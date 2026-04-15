import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Admin } from './components/admin/admin';
import { LoginComponent } from './components/login/login';
import { authGuard } from './components/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },  // ✅ Accueil → home
  { path: 'home', component: Home },                     // ✅ Page publique
  { path: 'admin', component: Admin, canActivate: [authGuard] }, // ✅ Protégée
  { path: 'login', component: LoginComponent },          // ✅ Page de login
  { path: '**', redirectTo: '/home' }                    // ✅ 404 → home
];