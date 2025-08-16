import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { WebServiceService } from '../web-service.service';
import { userLogin } from '../Models/User';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})

export class LoginComponent implements OnInit {
  userlogin: userLogin;
  userform: FormGroup;

  constructor(
    private router: Router,
    private webservice: WebServiceService,
    private http: HttpClient,
    private fb: FormBuilder
  ) {
    this.userform = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void { }

  onsubmit(): void {
    if (this.userform.valid) {
      this.userlogin = this.userform.value;
  
      this.webservice.loginUser(this.userlogin).subscribe({
        next: (res) => {
          console.log('Login successful:', res);  // Check the response structure here
          
          // Store the response data in the form or a variable for auto-filling
          if (res) {
           
            // Navigate to the next page if needed
            this.router.navigate(['/goals/' + res]).catch(error => {
              console.error('Navigation error:', error); // Handle navigation errors
            });
          } else {
            alert('Unexpected response format');
          }
        },
        error: (err) => {
          console.error('Login failed', err);  // Detailed error info
          let errorMessage = 'Login failed. Please check your credentials.';
          if (err.error?.message) {
            errorMessage = err.error.message; // Display specific error message if available
          }
          alert('Login failed. Please check your credentials.');
        }
      });
    } else {
      alert('Please fill both email and password fields correctly.');
    }
  }
  
  
  
}

