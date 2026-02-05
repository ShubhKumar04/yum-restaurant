import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'yum_token';

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    const primary = `${environment.apiUrl}/auth/login`;
    const fallback = `${environment.apiUrl}/auth/api/Auth/login`;
    return this.http.post(primary, { email, password }).pipe(
      catchError((err) => {
        if (err && err.status === 404) {
          return this.http.post(fallback, { email, password });
        }
        return throwError(() => err);
      })
    );
  }

  register(email: string, password: string, firstName: string, lastName: string) {
    const primary = `${environment.apiUrl}/auth/register`;
    const fallback = `${environment.apiUrl}/auth/api/Auth/register`;
    return this.http.post(primary, { email, password, firstName, lastName }).pipe(
      catchError((err) => {
        if (err && err.status === 404) {
          return this.http.post(fallback, { email, password, firstName, lastName });
        }
        return throwError(() => err);
      })
    );
  }

  saveToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getPayload(): any {
    const token = this.getToken();
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  getRole(): string | null {
    const payload = this.getPayload();
    if (!payload) return null;
    // role claim may be in 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role' or 'role'
    return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload['role'] || payload['roles'] || null;
  }

  getEmail(): string | null {
    const payload = this.getPayload();
    if (!payload) return null;
    // email claim may be in 'http://schemas.microsoft.com/ws/2008/06/identity/claims/emailaddress' or 'email'
    return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/emailaddress'] || payload['email'] || null;
  }

  getUserId(): string | null {
    const payload = this.getPayload();
    if (!payload) return null;
    // user id claim may be in 'http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier' or 'sub'
    return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier'] || payload['sub'] || payload['userid'] || null;
  }

  getName(): string | null {
    const payload = this.getPayload();
    if (!payload) return null;
    // Try common name claims: name, given_name + family_name, firstName/lastName
    if (payload['name']) return payload['name'];
    const given = payload['given_name'] || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'] || payload['firstName'];
    const family = payload['family_name'] || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'] || payload['lastName'];
    if (given || family) return [given, family].filter(Boolean).join(' ');
    // fallback to email
    return this.getEmail();
  }
}
