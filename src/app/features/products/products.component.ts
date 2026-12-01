import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIconComponent } from '@ng-icons/core';
import { EMPTY, Subject, of, timer } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

import { Product } from '../../core/models/product.model';
import { ProductsService } from '../../core/services/products.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgIconComponent],
  templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
  private readonly service = inject(ProductsService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productLoadRequests = new Subject<boolean>();

  columns:string[]=[];
  displayColumns:string[]=[];
  products:any = signal([]);
  loading = false;
  showForm = false;
  errorMessage = '';
  currentPage = 1;
  pageSize = 5;
  totalProducts = 0;
  searchTerm = '';
  readonly pageSizes = [5, 10, 25, 50];
  form: FormGroup;
  
  constructor() {

    this.form = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    categoryId: ['', Validators.required],
    category: ['', Validators.required],
    description: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    status: ['available', Validators.required],
    available: [true, Validators.required]
  });
  }

  ngOnInit(): void {
    this.productLoadRequests.pipe(
      switchMap((debounceSearch) =>
        (debounceSearch ? timer(300) : of(0)).pipe(
          switchMap(() => this.service.getAll(this.buildProductQuery())),
          catchError(() => {
            this.errorMessage = 'Unable to load products.';
            this.loading = false;
            return EMPTY;
          })
        )
      ),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((response) => {
      this.columns = Object.keys(response.data[0] || {});
      this.columns = this.columns.filter((column) => column !== '_id' && column !== '__v');
      this.displayColumns = this.columns.map(
        (column) => column.charAt(0).toUpperCase() + column.slice(1)
      );
      this.products.set(response.data);
      this.totalProducts = response.total;
      this.loading = false;
    });

    this.loadProducts();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.form.reset();
    }
  }

  loadProducts(debounceSearch = false): void {
    this.loading = true;
    this.errorMessage = '';
    this.productLoadRequests.next(debounceSearch);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.service.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading = false;
        this.showForm = false;
        this.form.reset();
        this.loadProducts();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to create product.';
      }
    });
  }

  deleteProduct(id: string): void {
    this.loading = true;
    this.service.remove(id).subscribe({
      next: () => {
        this.loading = false;
        if (this.products().length === 1 && this.currentPage > 1) {
          this.currentPage -= 1;
        }
        this.loadProducts();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to delete product.';
      }
    });
  }

  onSearchInput(search: string): void {
    this.searchTerm = search;
    this.currentPage = 1;
    this.loadProducts(true);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.loadProducts();
  }

  changePageSize(event: Event): void {
    const pageSize = Number((event.target as HTMLSelectElement).value);
    if (!this.pageSizes.includes(pageSize)) {
      return;
    }

    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadProducts();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalProducts / this.pageSize));
  }

  get firstProductNumber(): number {
    return this.totalProducts === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastProductNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalProducts);
  }

  private buildProductQuery(): {
    page: number;
    limit: number;
    search?: string;
  } {
    const search = this.searchTerm.trim();
    return {
      page: this.currentPage,
      limit: this.pageSize,
      ...(search ? { search } : {})
    };
  }

  downloadTemplate(): void {
    this.service.downloadTemplate().subscribe({
      next: (blob: Blob) => {
 
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download =  `product_template_${Date.now()}.xlsx`;
         document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.errorMessage = 'Unable to download template.';
      }
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file && file.size > 0) {
        const formData = new FormData();
        formData.append('file', file);
        this.uploadProducts(formData);
    }
  }

  uploadProducts(formData: FormData): void {
    this.service.uploadProducts(formData).subscribe({
      next: () => {
        console.log('Products uploaded successfully');
        this.loadProducts();
      },
      error: () => {
        this.errorMessage = 'Unable to upload products.';
      }
    }); 
  }


}
