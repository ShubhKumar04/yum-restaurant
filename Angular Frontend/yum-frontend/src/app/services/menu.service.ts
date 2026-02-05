import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface MenuItem {
  menuItemId: number;
  name?: string;
  price: number;
  categoryId: number;
  restaurantId: number;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  constructor(private http: HttpClient) {}

  getByRestaurant(restaurantId: number) {
    const url = `${environment.apiUrl}/restaurant/menu/${restaurantId}`;
    console.log('Fetching menu from:', url);
    return this.http.get<MenuItem[]>(url).pipe(
      catchError((err) => {
        console.error('Failed to fetch menu:', err);
        return throwError(() => err);
      })
    );
  }
}
