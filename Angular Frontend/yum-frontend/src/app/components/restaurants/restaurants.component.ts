import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RestaurantService, Restaurant } from '../../services/restaurant.service';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-restaurants',
  imports: [CommonModule, RouterModule],
  templateUrl: './restaurants.component.html',
  styleUrls: ['./restaurants.component.css']
})
export class RestaurantsComponent implements OnInit {
  restaurants: Restaurant[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private rs: RestaurantService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('RestaurantsComponent initialized');
    this.load();
  }

  load() {
    console.log('Loading restaurants...');
    this.loading = true;
    this.error = null;
    this.cdr.markForCheck();
    
    this.rs.getAll().subscribe({
      next: (data) => {
        console.log('Restaurants loaded:', data);
        this.restaurants = data || [];
        this.loading = false;
        console.log('Setting loading to false, restaurants count:', this.restaurants.length);
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load restaurants', err);
        this.error = err?.message || 'Failed to load restaurants';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  isAdmin(): boolean {
    const r = this.auth.getRole();
    if (!r) return false;
    return String(r).toLowerCase().includes('admin');
  }
}
