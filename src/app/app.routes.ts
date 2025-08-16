import {RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { LoginComponent } from "./login/login.component";
import { GoalsComponent } from "./goals/goals.component";
import { FormsModule } from '@angular/forms';
export const routes: Routes = [
    { path: '', component: LoginComponent },  // Default route
    { path: 'goals/:id', component:  GoalsComponent } // goals application route
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
  })
  export class AppRoutingModule { }