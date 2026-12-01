import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Order } from '../../core/models/order.model';
import { OrderStatusesService } from '../../core/services/order-statuses.service';
import { OrdersService } from '../../core/services/orders.service';
import { OrdersComponent } from './orders.component';

describe('OrdersComponent', () => {
  const statuses = [
    { id: 'pending', name: 'Pending Payment', description: '' },
    { id: 'processing', name: 'Processing', description: '' },
    { id: 'completed', name: 'Completed', description: '' }
  ];
  const orders: Order[] = [
    {
      id: 'order-1',
      customerId: 'customer-1',
      customer: 'Alex Customer',
      orderNumber: '1001',
      status: statuses[0],
      total: 25,
      itemsCount: 2,
      createdAt: '2026-12-01',
      items: 2
    }
  ];
  const ordersService = {
    getAll: vi.fn<() => Observable<{ data: Order[] }>>(
      () => of({ data: orders })
    ),
    update: vi.fn(() => of({}))
  };
  const orderStatusesService = {
    getAll: vi.fn(() => of({ data: statuses }))
  };

  let fixture: ComponentFixture<OrdersComponent>;
  let component: OrdersComponent;

  beforeEach(async () => {
    vi.clearAllMocks();
    ordersService.getAll.mockReturnValue(of({ data: orders }));
    orderStatusesService.getAll.mockReturnValue(of({ data: statuses }));

    await TestBed.configureTestingModule({
      imports: [OrdersComponent],
      providers: [
        { provide: OrdersService, useValue: ordersService },
        { provide: OrderStatusesService, useValue: orderStatusesService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads status options from the order statuses service', () => {
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

    expect(orderStatusesService.getAll).toHaveBeenCalledOnce();
    expect(Array.from(select.options).map((option) => option.textContent)).toEqual(
      statuses.map((status) => status.name)
    );
  });

  it('persists a selected status and reloads the orders', () => {
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = 'processing';
    select.dispatchEvent(new Event('change'));

    expect(ordersService.update).toHaveBeenCalledWith('order-1', {
      status: statuses[1]
    });
    expect(ordersService.getAll).toHaveBeenCalledTimes(2);
    expect(component.updatingOrderIds().has('order-1')).toBe(false);
  });

  it('restores the selected status and displays an error when the update fails', () => {
    ordersService.update.mockReturnValue(
      throwError(() => new Error('Request failed'))
    );
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = 'processing';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(select.value).toBe('pending');
    expect(fixture.nativeElement.textContent).toContain(
      'Unable to update order status.'
    );
    expect(component.updatingOrderIds().has('order-1')).toBe(false);
  });
});
