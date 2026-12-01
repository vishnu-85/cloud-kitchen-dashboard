import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  Product,
  ProductCreatePayload,
  ProductListQuery,
  ProductListResponse
} from '../models/product.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly api = inject(ApiService);

  getAll(query: ProductListQuery): Observable<ProductListResponse> {
    const params: Record<string, string | number | boolean> = {
      page: query.page,
      limit: query.limit,
    };
    if (query.search) {
      params['search'] = query.search;
    }

    return this.api.get<ProductListResponse>('/products', params);
  }

  getById(id: string): Observable<Product | { data: Product }> {
    return this.api.get<Product | { data: Product }>(`/products/${id}`);
  }

  create(payload: ProductCreatePayload): Observable<Product> {
    return this.api.post<Product>('/products', payload);
  }

  update(id: string, payload: ProductCreatePayload): Observable<Product> {
    return this.api.patch<Product>(`/products/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.api.delete<void>(`/products/${id}`);
  }

  downloadTemplate(): Observable<Blob> {
    return this.api.getBlob('/product-data/product-template');
  }
  uploadProducts(file: FormData): Observable<void> {
    return this.api.post('/product-data/product-upload', file);
  }
}
