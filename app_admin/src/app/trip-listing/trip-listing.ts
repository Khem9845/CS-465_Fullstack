import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TripCardComponent } from '../trip-card/trip-card';
import { TripDataService, TripListResponse } from '../services/trip-data.service';
import { AuthenticationService } from '../services/authentication.service';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, TripCardComponent],
  providers: [TripDataService],
  templateUrl: './trip-listing.html'
})
export class TripListingComponent implements OnInit {
  trips: Trip[] = [];
  message: string = '';

  // Pagination state
  currentPage: number = 1;
  totalPages: number = 1;
  totalTrips: number = 0;
  pageSize: number = 10;
  hasNextPage: boolean = false;
  hasPrevPage: boolean = false;

  constructor(
    private tripDataService: TripDataService,
    private authenticationService: AuthenticationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getTrips();
  }

  private getTrips(): void {
    this.tripDataService.getTrips(this.currentPage, this.pageSize).subscribe({
      next: (response: TripListResponse) => {
        // Read trips from response.trips — not the response itself
        this.trips = response.trips;
        this.totalTrips = response.pagination.total;
        this.totalPages = response.pagination.totalPages;
        this.hasNextPage = response.pagination.hasNextPage;
        this.hasPrevPage = response.pagination.hasPrevPage;
        this.message = this.trips.length > 0
          ? `Showing ${this.trips.length} of ${this.totalTrips} trips (page ${this.currentPage} of ${this.totalPages}).`
          : 'No trips found.';
      },
      error: (error: any) => {
        console.log('Error: ' + error);
        this.message = 'Error loading trips.';
      }
    });
  }

  public nextPage(): void {
    if (this.hasNextPage) {
      this.currentPage++;
      this.getTrips();
    }
  }

  public prevPage(): void {
    if (this.hasPrevPage) {
      this.currentPage--;
      this.getTrips();
    }
  }

  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  public addTrip(): void {
    this.router.navigate(['add-trip']);
  }
}