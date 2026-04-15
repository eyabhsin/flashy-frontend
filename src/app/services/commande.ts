import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CommandeRequest {
  client: {
    nom: string;
    prenom: string;
    telephone: string;
    gouvernorat: string;
    ville: string;
    adresse: string;
  };
  lignesCommande: {
    produit: { id: number };
    quantite: number;
  }[];
  notes: string;
}

@Injectable({
  providedIn: 'root'
})
export class CommandeService {

  private apiUrl = 'http://localhost:8080/api/commandes';

  constructor(private http: HttpClient) {}

  createCommande(commande: CommandeRequest): Observable<any> {
    return this.http.post(this.apiUrl, commande);
  }

  getAllCommandes(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, {
      headers: this.adminHeaders()
    });
  }

  updateStatut(id: number, statut: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}/statut?statut=${statut}`, {},
      { headers: this.adminHeaders() }
    );
  }

  getCommandesByStatut(statut: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/statut/${statut}`,
      { headers: this.adminHeaders() }
    );
  }

  private adminHeaders(): HttpHeaders {
    const credentials = btoa('admin:flashy2026');
    return new HttpHeaders({
      Authorization: `Basic ${credentials}`
    });
  }
}
