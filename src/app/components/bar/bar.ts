import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bar.html',
  styleUrl: './bar.css'
})
export class BarComponent implements OnInit, OnDestroy {

  messages = [
    '🚚 Livraison gratuite à partir de 200 DT !',
    '⚡ Flash USB haute vitesse — Meilleure qualité en Tunisie !',
    '🎁 Promotions spéciales chaque semaine !',
    '📦 Livraison rapide partout en Tunisie !',
  ];

  currentIndex = 0;
  interval: any;

  ngOnInit() {
    this.interval = setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.messages.length;
    }, 3000);
  }

  ngOnDestroy() {
    clearInterval(this.interval);
  }
}