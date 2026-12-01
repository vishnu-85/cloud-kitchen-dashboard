import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { heroPencilSquare, heroTrash } from '@ng-icons/heroicons/outline';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { vi } from 'vitest';

import {
  Product,
  ProductListQuery,
  ProductListResponse
} from '../../core/models/product.model';
import { ProductsService } from '../../core/services/products.service';
import { ProductsComponent } from './products.component';

describe('ProductsComponent', () => {
  const product: Product = {
    _id: 'product-1',
    categoryId: { _id: 'category-1', name: 'Noodles', slug: 'noodles' },
    name: 'Ramen',
    slug: 'ramen',
    description: 'Noodle soup',
    price: 12,
    discountPrice: 0,
    image: '',
    images: [],
    foodType: 'veg',
    isSpicy: false,
    spiceLevel: 'mild',
    preparationTime: 10,
    isAvailable: true,
    isFeatured: false,
    isBestseller: false,
    rating: 0,
    totalReviews: 0,
    __v: 0,
    createdAt: '',
    updatedAt: '',
    stock: 5
  };
  const response: ProductListResponse = { data: [product], total: 21 };
  const productsService = {
    getAll: vi.fn<(query: ProductListQuery) => Observable<ProductListResponse>>(
      () => of(response)
    )
  };

  let fixture: ComponentFixture<ProductsComponent>;
  let component: ProductsComponent;

  beforeEach(async () => {
    vi.clearAllMocks();
    productsService.getAll.mockReturnValue(of(response));

    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [
        { provide: ProductsService, useValue: productsService },
        provideRouter([]),
        provideIcons({ heroPencilSquare, heroTrash })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requests the selected page from the products API', () => {
    component.changePage(2);

    expect(productsService.getAll).toHaveBeenLastCalledWith({
      page: 2,
      limit: 10
    });
    expect(component.currentPage).toBe(2);
  });

  it('searches by name and resets pagination to the first page', () => {
    component.changePage(2);
    vi.useFakeTimers();
    try {
      component.onSearchInput('  ramen  ');
      vi.advanceTimersByTime(300);

      expect(productsService.getAll).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        search: 'ramen'
      });
      expect(component.currentPage).toBe(1);
      expect(component.searchTerm).toBe('  ramen  ');
    } finally {
      vi.useRealTimers();
    }
  });
});
