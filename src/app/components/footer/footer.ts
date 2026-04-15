import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  phoneNumber = '21651655195';
  whatsappLink = `https://wa.me/${this.phoneNumber}`;
  facebookLink = 'https://www.facebook.com/flashy.tn';
  instagramLink = 'https://www.instagram.com/flashy.tn';
  
  currentYear = new Date().getFullYear();
}