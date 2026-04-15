import { Component } from '@angular/core';
import { BarComponent } from '../bar/bar';
import { HeaderComponent } from '../header/header';
import { Hero } from '../hero/hero';
import { Produits } from '../produits/produits';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [BarComponent, HeaderComponent, Hero, Produits],
  template: `
    <app-bar></app-bar>
    <app-header></app-header>
    <app-hero></app-hero>
    <app-produits></app-produits>
  `
})
export class Home {}