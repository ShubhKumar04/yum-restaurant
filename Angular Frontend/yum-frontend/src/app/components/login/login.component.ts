import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  error: string | null = null;
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  submit() {
    if (!this.form || this.form.invalid) {
      console.log('Form is invalid:', this.form?.errors, this.form?.get('email')?.errors, this.form?.get('password')?.errors);
      return;
    }
    
    this.error = null;
    this.loading = true;
    const { email, password } = this.form.value;
    
    console.log('Attempting login with email:', email);
    console.log('API URL:', `${environment.apiUrl}/auth/login`);
    
    this.auth.login(email, password).subscribe({
      next: (res: any) => {
        console.log('Login response:', res);
        const token = res?.token || res?.Token || res?.data?.token || (typeof res === 'string' ? res : null);
        if (token) {
          console.log('Token received, saving to localStorage');
          this.auth.saveToken(token);
          console.log('Navigating to /restaurants');
          this.router.navigate(['/restaurants']).then(success => {
            console.log('Navigation result:', success);
          });
        } else {
          this.error = `Login failed: Server response was ${JSON.stringify(res)}. Expected "token" or "Token" field.`;
          console.error('No token in response:', res);
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Login error:', err);
        const errMsg = err?.error?.Message || err?.error?.message || err?.error || err?.statusText || 'Login failed';
        this.error = `API Error: ${typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg)}`;
        this.loading = false;
      }
    });
  }
}

