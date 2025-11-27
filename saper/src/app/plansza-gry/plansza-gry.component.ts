import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameService, PoziomTrudnosci } from '../game.service';
import { KomorkaComponent } from '../komorka/komorka.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-plansza-gry',
  imports: [KomorkaComponent, CommonModule],
  templateUrl: './plansza-gry.component.html',
  styleUrls: ['./plansza-gry.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlanszaGryComponent {
  public readonly serwisGry = inject(GameService);

  public ustawPoziomTrudnosci(poziom: PoziomTrudnosci): void {
    this.serwisGry.ustawPoziomTrudnosci(poziom);
  }

  public restartujGre(): void {
    this.serwisGry.inicjalizujGre();
  }
}
