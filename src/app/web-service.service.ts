import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { UserDetails } from './Models/UserDetails';
import { User, userLogin } from './Models/User';

@Injectable({
  providedIn: 'root'
})
export class WebServiceService {
  private apiUrl = 'https://localhost:44363/api';

  constructor(private http: HttpClient) { }

  // Login method
  // Login method in web-service.service.ts
  loginUser(user: userLogin): Observable<User> {
    const url = `${this.apiUrl}/User/login`;
    return this.http.post<User>(url, user).pipe(
      catchError((error) => {
        console.error('Login error', error);
        return throwError(() => new Error('Login failed'));
      })
    );
  }


  // Method to submit UserDetails
  submitUserDetails(userDetails: UserDetails): Observable<any> {
    const url = `${this.apiUrl}/UserDetails/submit-details`;
    return this.http.post(url, userDetails, { responseType: 'text' }).pipe(
      catchError(this.handleError)
    );
  }

  // Method to submit UserDetails
  // submitUserDetails(userDetails: UserDetails): Observable<string> {
  //   const url = `${this.apiUrl}/UserDetails/submit-details`;
  //   return this.http.post<string>(url, userDetails,{ responseType: 'text' as 'json' }).pipe(
  //     catchError((error) => {
  //       console.error('Submission error', error);
  //       return throwError(() => new Error('Submission failed'));
  //     })
  //   );
  // };
  // Get user by ID method
  getUserById(id: string) {
    const url = `${this.apiUrl}/User/user-details/`+ id;
    return this.http.get<any>(url);
  }

 
   // Get managers by manager ID
   getManagerById(managerId: string): Observable<{ id: string, name: string }[]> {
    const url = `${this.apiUrl}/UserDetails/users-by-manager/${managerId}`;
    return this.http.get<{ id: string, name: string }[]>(url).pipe(
      catchError(this.handleError)
    );
  }

  // Get employees by manager ID
  getEmployeesByManagerId(managerId: string): Observable<{ id: string, name: string }[]> {
    const url = `${this.apiUrl}/employees?managerId=${managerId}`;
    return this.http.get<{ id: string, name: string }[]>(url).pipe(
      catchError(this.handleError)
    );
  }

  // Get employee details by ID
  getEmployeeById(employeeId: string): Observable<UserDetails> {
    const url = `${this.apiUrl}/employees/${employeeId}`;
    return this.http.get<UserDetails>(url).pipe(
      catchError(this.handleError)
    );
  }

  PatchUser(userId: string, quarter: string): Observable<any> {
    const url = `${this.apiUrl}/UserDetails/get-quarter-details?userId=${userId}&quarter=${quarter}`;
    return this.http.get<any>(url).pipe(
      catchError(this.handleError)
    );
  }
  private handleError(error: HttpErrorResponse) {
    // Log the error to the console for debugging
    console.error('An error occurred:', error.message);

    // Customize the error message based on status code or other factors
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      // Backend returned an unsuccessful response code
      errorMessage = `Server-side error: ${error.status} ${error.message}`;
    }

    // Optionally log the error to an external logging service

    return throwError(() => new Error(errorMessage));
  }
}
