import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { OrderStatus } from '../../core/models/order.model';
import { OrderStatusesService } from '../../core/services/order-statuses.service';

@Component({
  selector: 'app-order-status',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-status.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderStatusComponent implements OnInit {
  private readonly service = inject(OrderStatusesService);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly statuses = signal<OrderStatus[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly deletingStatusId = signal<string | null>(null);
  readonly updatingStatusId = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly editingStatusId = signal<string | null>(null);
  readonly errorMessage = signal('');

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(250)]]
  });

  ngOnInit(): void {
    this.loadStatuses();
  }

  loadStatuses(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.service.getAll({ isActive: true }).subscribe({
      next: (response) => {
        this.statuses.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Unable to load order statuses.');
      }
    });
  }

  toggleForm(): void {
    if (this.showForm()) {
      this.cancelForm();
      return;
    }

    this.resetForm();
    this.showForm.set(true);
  }

  editStatus(status: OrderStatus): void {
    this.editingStatusId.set(status._id);
    this.form.setValue({
      name: status.name,
      description: status.description
    });
    this.errorMessage.set('');
    this.showForm.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.editingStatusId();
    const formValue = this.form.getRawValue();
    const payload = {
      ...formValue,
      name: formValue.name.trim().toLowerCase().replace(/\s+/g, '_')
    };
    this.isSaving.set(true);
    this.errorMessage.set('');

    const request = id
      ? this.service.update(id, payload)
      : this.service.create(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.cancelForm();
        this.loadStatuses();
      },
      error: () => {
        this.isSaving.set(false);
        this.errorMessage.set(`Unable to ${id ? 'update' : 'create'} order status.`);
      }
    });
  }

  deleteStatus(status: OrderStatus): void {
    this.deletingStatusId.set(status._id);
    this.errorMessage.set('');
    this.service.remove(status._id).subscribe({
      next: () => {
        this.deletingStatusId.set(null);
        this.loadStatuses();
      },
      error: () => {
        this.deletingStatusId.set(null);
        this.errorMessage.set('Unable to delete order status.');
      }
    });
  }

  updateStatus(status: OrderStatus, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const isActive = checkbox.checked;
    this.updatingStatusId.set(status._id);
    this.errorMessage.set('');

    this.service.update(status._id, { isActive }).subscribe({
      next: () => {
        this.updatingStatusId.set(null);
        this.loadStatuses();
      },
      error: () => {
        checkbox.checked = status.isActive;
        this.updatingStatusId.set(null);
        this.errorMessage.set(`Unable to update ${status.name} status.`);
      }
    });
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.resetForm();
  }

  private resetForm(): void {
    this.form.reset({ name: '', description: '' });
    this.editingStatusId.set(null);
    this.errorMessage.set('');
  }
}
