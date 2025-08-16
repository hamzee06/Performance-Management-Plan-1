import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GoalsComponent } from "./goals/goals.component";
import { LoginComponent } from "./login/login.component";
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,GoalsComponent, LoginComponent,FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'my-ng-app';
}
