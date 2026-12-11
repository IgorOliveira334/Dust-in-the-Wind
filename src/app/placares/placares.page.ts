import { Component } from "@angular/core";
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton
} from "@ionic/angular/standalone";
import { ArticlesComponent } from "../articles/articles.component";

@Component({
  selector: "app-placares",
  templateUrl: "./placares.page.html",
  styleUrls: ["./placares.page.scss"],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    ArticlesComponent
  ]
})
export class PlacaresPage {}
