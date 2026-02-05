import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MenuService, MenuItem } from '../../services/menu.service';

@Component({
  standalone: true,
  selector: 'app-menu',
  imports: [CommonModule, RouterModule],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {
  restaurantId!: number;
  restaurantName: string = '';
  menuItems: MenuItem[] = [];
  loading = false;
  error: string | null = null;
  cart: { [key: number]: number } = {}; // menuItemId -> quantity

  constructor(
    private route: ActivatedRoute,
    private menuService: MenuService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.restaurantId = +params['id'];
      this.route.queryParams.subscribe(queryParams => {
        this.restaurantName = queryParams['name'] || 'Restaurant';
        console.log('MenuComponent loaded for restaurant:', this.restaurantId, this.restaurantName);
        this.loadMenu();
      });
    });
  }

  loadMenu() {
    console.log('Loading menu for restaurant:', this.restaurantId);
    this.loading = true;
    this.error = null;
    this.cdr.markForCheck();
    
    this.menuService.getByRestaurant(this.restaurantId).subscribe({
      next: (data) => {
        console.log('Menu loaded:', data);
        this.menuItems = data || [];
        this.loading = false;
        console.log('Setting loading to false, menu items count:', this.menuItems.length);
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load menu', err);
        this.error = err?.message || 'Failed to load menu';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  addToCart(item: MenuItem) {
    if (!this.cart[item.menuItemId]) {
      this.cart[item.menuItemId] = 0;
    }
    this.cart[item.menuItemId]++;
    console.log(`Added ${item.name} to cart. Quantity:`, this.cart[item.menuItemId]);
  }

  removeFromCart(itemId: number) {
    if (this.cart[itemId] && this.cart[itemId] > 0) {
      this.cart[itemId]--;
      if (this.cart[itemId] === 0) {
        delete this.cart[itemId];
      }
    }
  }

  getCartCount(itemId: number): number {
    return this.cart[itemId] || 0;
  }

  getTotalItems(): number {
    return Object.values(this.cart).reduce((sum, qty) => sum + qty, 0);
  }

  goBack() {
    this.router.navigate(['/restaurants']);
  }
}
