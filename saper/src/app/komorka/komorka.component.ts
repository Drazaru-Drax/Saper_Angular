import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Komorka, GameService } from '../game.service';

@Component({
  selector: 'app-komorka',
  imports: [CommonModule],
  templateUrl: './komorka.component.html',
  styleUrls: ['./komorka.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KomorkaComponent {
  public komorka = input.required<Komorka>();
  private readonly serwisGry = inject(GameService);

  public readonly klasaCss = computed(() => {
    const k = this.komorka();
    let klasy = 'komorka';
    if (k.jestOdkryta) {
      klasy += ' odkryta';
      if (k.maMine) {
        klasy += ' mina-odkryta';
      }
    } else if (k.jestOflagowana) {
      klasy += ' jest-oflagowana';
    }
    return klasy;
  });

  public handleClick(event: MouseEvent): void {
    event.preventDefault();
    if (this.serwisGry.statusGry() === 'przegrana' || this.serwisGry.statusGry() === 'wygrana') {
      return;
    }
    this.serwisGry.odkryjKomorke(this.komorka());
  }

  public handleRightClick(event: MouseEvent): void {
    event.preventDefault();
    if (this.serwisGry.statusGry() === 'przegrana' || this.serwisGry.statusGry() === 'wygrana') {
      return;
    }
    this.serwisGry.przelaczFlage(this.komorka());
  }

  public get klasaSasiadow(): string {
    const k = this.komorka();
    if (k.jestOdkryta && !k.maMine && k.sasiednieMiny > 0) {
      return `sasiednie-miny-${k.sasiednieMiny}`;
    }
    return '';
  }
}
