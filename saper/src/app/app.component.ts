import { Component } from '@angular/core';
import { PlanszaGryComponent } from './plansza-gry/plansza-gry.component';

@Component({
  selector: 'app-root',
  imports: [PlanszaGryComponent],
  template: `
    <main>
      <app-plansza-gry></app-plansza-gry>
    </main>
  `
})
export class AppComponent {}
