import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { ApiService } from './api.service';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  it('passes pagination and name-search filters to the products endpoint', () => {
    const apiService = {
      get: vi.fn(() => of({ data: [], total: 0 }))
    };

    TestBed.configureTestingModule({
      providers: [
        ProductsService,
        { provide: ApiService, useValue: apiService }
      ]
    });

    const service = TestBed.inject(ProductsService);
    const query = { page: 2, limit: 10, search: 'ramen' };

    service.getAll(query).subscribe();

    expect(apiService.get).toHaveBeenCalledWith('/products', query);
  });
});
