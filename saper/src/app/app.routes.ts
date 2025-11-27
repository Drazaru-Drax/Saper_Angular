import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./plansza-gry/plansza-gry.component').then(m => m.PlanszaGryComponent)
    }
];
