import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators, ValidatorFn } from '@angular/forms';
import { WebServiceService } from '../web-service.service';
import { HttpClient } from '@angular/common/http';
import { UserDetails } from '../Models/UserDetails';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './goals.component.html',
  styleUrls: ['./goals.component.css']
})
export class GoalsComponent {

  ratings: number[] = Array.from({ length: 101 }, (_, i) => i);
  userform: FormGroup;
  userform2: FormGroup;
  isFormSubimitted: boolean = false;
  SelectedQuarter: string = '';
  isDateDisabled = false;
  maxDate: string = '';
  minDate: string = '';
  dynamicHeading: string = '';
  userDetails: UserDetails = {} as UserDetails;
  UserId: string;
  employeeId:string;
  UserQuarter:string= "";
  user: any;
  quarters: any; // Initialize as an empty array
  today: Date = new Date();
  isEmployeeRole: boolean = false;
  isManagerRole: boolean = false;
  employees: any[] = [];
  managers: { id: string, name: string }[] = [];
  employeList:any[]=[];
  selectedEmployee:any;
  constructor(private webservice: WebServiceService, private http: HttpClient, private route: ActivatedRoute) {
    this.userform = new FormGroup({
      EmployeeName: new FormControl("", [Validators.required]),
      ManagerName: new FormControl("", [Validators.required]),
      CurrentRole: new FormControl("", [Validators.required]),
      SubmittedDate: new FormControl("", [Validators.required]),
    });

    this.userform2 = new FormGroup({
      Goals: new FormControl("", []),
      Expectations: new FormControl("", []),
      Achievements: new FormControl("", []),
      Remarks: new FormControl("", []),
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.UserId = params['id'];
      this.webservice.getUserById(this.UserId).subscribe(res => {
        this.user = res;
        this.userDetails = res;
        this.employees = this.user.employeesInfo || []; // Handle cases where employeesInfo might be undefined
        this.selectedEmployee=this.employees[0];
       
        this.userform.patchValue({
          EmployeeName: this.user.employeesInfo[0].name,
          ManagerName: this.user.managerInfo.name,
          CurrentRole: this.user.currentRole,
          SubmittedDate: this.getDefaultSubmittedDate()
        });
        this.setInitialRoleFields();
        this.setupRoleBasedValidation();
      });

      const managerId = params['managerId']; // Update this line if necessary to get managerId
      if (managerId) {
        this.loadManagerById(managerId);
      }
    });
  }

  

  // Function to get the default submitted date
  getDefaultSubmittedDate(): string {
    const submittedDate = this.userDetails?.submittedDate;
    if (submittedDate) {
      const date = new Date(submittedDate);
      // Ensure the date is valid
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    }
    // Return today's date if `submittedDate` is unavailable or invalid
    return this.today.toISOString().split('T')[0];
  }

 
  onpatchUser(selectedQuarter: string) {
    if (this.UserId) {
      this.webservice.PatchUser(this.UserId, selectedQuarter).subscribe(
        data => {
          if (data && data.employeequarterInfo && Array.isArray(data.employeequarterInfo)) {
            debugger
             this.employeList = data.employeequarterInfo.filter(x=>x.employeeId==this.selectedEmployee.id);
            
            if (this.UserId) {
              this.userform2.patchValue({
                Goals: this.employeList[0].goals || '',
                Expectations: this.employeList[0].managerInfo?.expectation || '',
                Achievements: this.employeList[0].achievements || '',
                Remarks:this.employeList[0].managerInfo?.remarks || ''
              });
            } else {
              console.warn(`No data found for quarter ${selectedQuarter}`);
              this.userform2.reset();
            }
          } else {
            console.warn('Employee quarter data is missing or not in expected format');
          }
        },
        error => {
          console.error('Error fetching quarter data:', error);
          console.warn('Employee quarter data is missing or not in expected format');
        }
      );
    } else {
      console.warn('User data is not available');
    }
  }




  // Manager role work
  loadManagerById(managerId: string) {
    this.webservice.getManagerById(managerId).subscribe(res => {
      this.managers = res;
    }, error => {
      console.error('Error fetching managers:', error);
    });
  }

  onManagerChange(event: Event) {
    const selectedManagerId = (event.target as HTMLSelectElement).value;
    if (selectedManagerId) {
      this.loadEmployeesByManager(selectedManagerId);
    }
  }

  loadEmployeesByManager(managerId: string) {
    this.webservice.getEmployeesByManagerId(managerId).subscribe(res => {
      this.employees = res;
    });
  }

  onEmployeeChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedEmployeeId = selectElement.value;
     this.selectedEmployee = this.employees.find(emp => emp.id === selectedEmployeeId);
    if (this.selectedEmployee) {
      this.userform.patchValue({
        EmployeeName: this.selectedEmployee.name
      });
      const employeeInfo=this.employeList.filter(x=>x.employeeId==this.selectedEmployee.id);
      this.userform2.patchValue({
        Goals:  employeeInfo.length > 0 ? employeeInfo[0].goals || '' : '',
        Achievements: employeeInfo.length > 0 ? employeeInfo[0].achievements || '' : '',
        Expectations:employeeInfo.length > 0 ? employeeInfo[0].managerInfo?.expectation || '':'',
        Remarks:employeeInfo.length ?employeeInfo[0].managerInfo?.remarks || '':''
      });
    }
  }
  // End of manager role work

  setInitialRoleFields() {
    const currentRole = this.userform.get('CurrentRole')?.value;
    if (currentRole) {
      this.onCurrentRoleChange(currentRole);
    }
  }

  onCurrentRoleChange(role: string) {
    this.isEmployeeRole = role === 'Employee';
    this.isManagerRole = role === 'Manager';
    this.setupRoleBasedValidation();
  }

  setControlsState(fields: string[], enable: boolean) {
    fields.forEach(field => {
      const control = this.userform2.get(field);
      if (control) {
        if (enable) {
          control.enable();
        } else {
          control.disable();
        }
      }
    });
  }

  setupRoleBasedValidation() {
    this.clearValidators('Goals');
    this.clearValidators('Achievements');
    this.clearValidators('Expectations');
    this.clearValidators('Remarks');

    if (this.isEmployeeRole) {
      this.setControlsState(['Expectations', 'Remarks'], false);
    }

    if (this.isManagerRole) {
      this.setControlsState(['Goals', 'Achievements'], false);
    }

    if (this.isEmployeeRole && this.isManagerRole) {
      this.setValidators('Goals', [Validators.required]);
      this.setValidators('Achievements', [Validators.required]);
      this.setValidators('Expectations', [Validators.required]);
      this.setValidators('Remarks', [Validators.required]);
    } else if (this.isEmployeeRole) {
      this.setValidators('Goals', [Validators.required]);
      this.setValidators('Achievements', [Validators.required]);
      this.setValidators('Expectations', []);
      this.setValidators('Remarks', []);
    } else if (this.isManagerRole) {
      this.setValidators('Goals', []);
      this.setValidators('Achievements', []);
      this.setValidators('Expectations', [Validators.required]);
      this.setValidators('Remarks', [Validators.required]);
    }
  }

  clearValidators(fieldName: string) {
    const control = this.userform2.get(fieldName);
    if (control) {
      control.clearValidators();
      control.updateValueAndValidity();
    }
  }

  setValidators(fieldName: string, validators: ValidatorFn | ValidatorFn[]) {
    const control = this.userform2.get(fieldName);
    if (control) {
      control.setValidators(validators);
      control.updateValueAndValidity();
    }
  }

  setInitialQuarter() {
    const currentMonth = new Date().getMonth() + 1;
    if (currentMonth >= 1 && currentMonth <= 3) {
      this.SelectedQuarter = 'Q1';
    } else if (currentMonth >= 4 && currentMonth <= 6) {
      this.SelectedQuarter = 'Q2';
    } else if (currentMonth >= 7 && currentMonth <= 9) {
      this.SelectedQuarter = 'Q3';
    } else {
      this.SelectedQuarter = 'Q4';
    }
    this.updateDateInputFields();
    this.updateValidators();
   
  }
 
//   onQuarterChange(event: Event) {
//     const target = event.target as HTMLSelectElement;
//     this.SelectedQuarter = target.value;
//     this.updateDateInputFields();
//     this.updateValidators();
//     this.dynamicHeading = this.SelectedQuarter ? `Welcome to ${this.SelectedQuarter}` : '';
//     this.userform2.reset();
//     const quarter = this.user.quarters.find(x => x.targetDuration === this.SelectedQuarter);
//     this.getDefaultSubmittedDate();
//     this.userform2.get('SubmittedDate')?.setValue(this.getDefaultSubmittedDate());
// this.patchQuarterData(this.UserId);
//   }
// onQuarterChange(event: Event) {
//   const target = event.target as HTMLSelectElement;
//   this.SelectedQuarter = target.value;
  
//   this.updateDateInputFields();
//   this.updateValidators();
  
//   this.dynamicHeading = this.SelectedQuarter ? `Welcome to ${this.SelectedQuarter}` : '';
  
//   // Reset the form before patching new data
//   this.userform2.reset();
  
//   // Fetch and display the quarter data
//   this.patchQuarterData(this.SelectedQuarter);
  
//   // Update the submitted date field
//   this.userform.get('SubmittedDate')?.setValue(this.getDefaultSubmittedDate());
// }

onQuarterChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  this.SelectedQuarter = target.value;

  // Reset the form before patching new data
  this.userform2.reset();

  // Fetch and display the quarter data
  this.onpatchUser(this.SelectedQuarter);

  // Update form fields and validators
  this.updateDateInputFields();
  this.updateValidators();
  this.dynamicHeading = this.SelectedQuarter ? `Welcome to ${this.SelectedQuarter}` : '';
  this.userform.get('SubmittedDate')?.setValue(new Date().toISOString().split('T')[0]);
}




  updateDateInputFields() {
    const currentYear = new Date().getFullYear();
    switch (this.SelectedQuarter) {
      case 'Q1':
        this.minDate = `${currentYear}-01-01`;
        this.maxDate = `${currentYear}-03-31`;
        break;
      case 'Q2':
        this.minDate = `${currentYear}-04-01`;
        this.maxDate = `${currentYear}-06-30`;
        break;
      case 'Q3':
        this.minDate = `${currentYear}-07-01`;
        this.maxDate = `${currentYear}-09-30`;
        break;
      case 'Q4':
        this.minDate = `${currentYear}-10-01`;
        this.maxDate = `${currentYear}-12-31`;
        break;
      default:
        this.minDate = '';
        this.maxDate = '';
        break;
    }
  }

  updateValidators() {
    const goalsControl = this.userform2.get('Goals');
    const achievementsControl = this.userform2.get('Achievements');
    const expectationsControl = this.userform2.get('Expectations');
    const remarksControl = this.userform2.get('Remarks');

    // Apply validators for selected quarter
    [goalsControl, achievementsControl, expectationsControl, remarksControl].forEach(control => {
      if (control) {
        control.setValidators([Validators.required, Validators.minLength(4)]);
        control.updateValueAndValidity();
      }
    });
  }

  onsubmit(message:string) {
    this.isFormSubimitted = true;
    this.userform.get('SubmittedDate')?.setValue(new Date().toISOString().split('T')[0]);
    console.log('Userform validity:', this.userform.valid);
    console.log('Userform2 validity:', this.userform2.valid);

    if (this.userform.valid && this.userform2.valid) {
      this.userDetails = {
        ...this.userform.value,
        ...this.userform2.value,
        userId:this.user.id,
        targetDuration: this.SelectedQuarter,
        employeeId: this.isManagerRole?this.selectedEmployee.id:null
      };

      this.webservice.submitUserDetails(this.userDetails).subscribe({
        next: (res) => {
          console.log('Form submitted successfully:', res);
        },
        error: (err) => {
          console.error('Form submission failed', err);
          console.log('Response body:', err.error); // Inspect response body
          alert('Form submission failed. Please check your details.');
        }
      });
    } else {
      console.log('Form is invalid');
      alert('Please fill in all required fields.');
    }
    alert(message)
  }

}
