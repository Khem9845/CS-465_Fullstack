import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthenticationService } from './authentication.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthenticationService,
    private router: Router
  ) { }

  canActivate(route: ActivatedRouteSnapshot): boolean {
    // First check if logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return false;
    }

    // Check role if specified in route data
    const requiredRole = route.data?.['role'];
    if (requiredRole && !this.authService.hasRole(requiredRole)) {
      this.router.navigateByUrl('/unauthorized');
      return false;
    }

    return true;
  }
}