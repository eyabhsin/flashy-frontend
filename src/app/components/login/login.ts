import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  showPassword: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    console.log('Tentative de connexion avec:', this.username);

    this.http.post('http://localhost:8080/api/auth/login', {
      username: this.username,
      password: this.password
    }).subscribe({
      next: (response: any) => {
        console.log('Réponse reçue:', response);
        
        // Sauvegarder le token
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
        
        // Redirection vers admin
        this.router.navigate(['/admin']);
      },
      error: (error) => {
        console.error('Erreur détaillée:', error);
        
        if (error.status === 401) {
          this.errorMessage = 'Nom d\'utilisateur ou mot de passe incorrect';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 8080.';
        } else if (error.status === 403) {
          this.errorMessage = 'Accès non autorisé. Vérifiez vos identifiants.';
        } else {
          this.errorMessage = `Erreur: ${error.message || 'Erreur inconnue'}`;
        }
        this.isLoading = false;
      }
    });
  }
}