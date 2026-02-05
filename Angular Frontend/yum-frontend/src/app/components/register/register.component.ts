import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  form!: FormGroup;
  message: string | null = null;
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(3)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required]
    });
  }

  submit() {
    if (!this.form || this.form.invalid) {
      return;
    }
    this.message = null;
    this.loading = true;
    const { email, password, firstName, lastName } = this.form.value;
    
    console.log('Attempting registration with email:', email);
    
    this.auth.register(email, password, firstName, lastName).subscribe({
      next: () => {
        console.log('Registration successful');
        this.message = 'Registration successful — redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 1500);
        this.loading = false;
      },
      error: (err) => {
        console.error('Registration error:', err);
        this.message = err?.error?.Message || err?.error?.message || err?.statusText || 'Registration failed';
        this.loading = false;
      }
    });
  }
}
