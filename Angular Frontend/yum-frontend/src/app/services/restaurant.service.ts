import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface Restaurant {
  restaurantId: number;
  name?: string;
  location?: string;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  constructor(private http: HttpClient) {}

  getAll() {
    const url = `${environment.apiUrl}/restaurant/restaurant`;
    console.log('Fetching restaurants from:', url);
    return this.http.get<Restaurant[]>(url).pipe(
      catchError((err) => {
        console.error('Failed to fetch restaurants:', err);
        return throwError(() => err);
      })
    );
  }
}
