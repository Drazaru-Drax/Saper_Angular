
import { Injectable, signal, computed } from '@angular/core';

export interface Komorka {
  maMine: boolean;
  jestOdkryta: boolean;
  jestOflagowana: boolean;
  sasiednieMiny: number;
  rzad: number;
  kolumna: number;
}

export type StatusGry = 'oczekiwanie' | 'wTrakcie' | 'wygrana' | 'przegrana';
export type PoziomTrudnosci = 'latwy' | 'sredni' | 'trudny';

interface UstawieniaPoziomu {
  rozmiar: number;
  miny: number;
}

const USTAWIENIA_POZIOMOW: Record<PoziomTrudnosci, UstawieniaPoziomu> = {
  latwy: { rozmiar: 9, miny: 10 },
  sredni: { rozmiar: 16, miny: 40 },
  trudny: { rozmiar: 22, miny: 99 }
};

@Injectable({
  providedIn: 'root'
})
export class GameService {
  public readonly poziomTrudnosci = signal<PoziomTrudnosci>('latwy');
  
  public readonly rozmiarPlanszy = computed(() => USTAWIENIA_POZIOMOW[this.poziomTrudnosci()].rozmiar);
  public readonly liczbaMin = computed(() => USTAWIENIA_POZIOMOW[this.poziomTrudnosci()].miny);

  public readonly plansza = signal<Komorka[][]>([]);
  public readonly statusGry = signal<StatusGry>('oczekiwanie');

  constructor() {
    this.inicjalizujGre();
  }

  public ustawPoziomTrudnosci(poziom: PoziomTrudnosci): void {
    this.poziomTrudnosci.set(poziom);
    this.inicjalizujGre();
  }

  public inicjalizujGre(): void {
    this.plansza.set(this.stworzPustaPlansze());
    this.statusGry.set('oczekiwanie');
  }

  public odkryjKomorke(komorka: Komorka): void {
    const status = this.statusGry();
    if (status === 'wygrana' || status === 'przegrana' || komorka.jestOflagowana || komorka.jestOdkryta) {
      return;
    }

    let aktualnaPlansza = this.plansza().map(rzad => rzad.map(k => ({ ...k })));

    if (status === 'oczekiwanie') {
      this.rozmiescMiny(aktualnaPlansza, komorka.rzad, komorka.kolumna);
      this.obliczLiczbeSasiadujacychMin(aktualnaPlansza);
      this.statusGry.set('wTrakcie');
    }

    const kliknietaKomorka = aktualnaPlansza[komorka.rzad][komorka.kolumna];
    this.odkryjLogike(kliknietaKomorka, aktualnaPlansza);
    
    this.plansza.set(aktualnaPlansza);
  }

  private odkryjLogike(komorka: Komorka, plansza: Komorka[][]): void {
    if (komorka.jestOdkryta || komorka.jestOflagowana) {
        return;
    }

    komorka.jestOdkryta = true;

    if (komorka.maMine) {
      this.statusGry.set('przegrana');
      this.odkryjWszystkieMiny(plansza);
      return;
    }

    if (komorka.sasiednieMiny === 0) {
      this.odkryjSasiadow(komorka, plansza);
    }
    
    this.sprawdzCzyWygrana(plansza);
  }


  public przelaczFlage(komorka: Komorka): void {
    if (this.statusGry() === 'wygrana' || this.statusGry() === 'przegrana' || komorka.jestOdkryta) {
      return;
    }

    const nowaPlansza = this.plansza().map(rzad => rzad.map(k => ({ ...k })));
    nowaPlansza[komorka.rzad][komorka.kolumna].jestOflagowana = !nowaPlansza[komorka.rzad][komorka.kolumna].jestOflagowana;
    this.plansza.set(nowaPlansza);
  }
  
  private stworzPustaPlansze(): Komorka[][] {
    const rozmiar = this.rozmiarPlanszy();
    const nowaPlansza: Komorka[][] = [];
    for (let i = 0; i < rozmiar; i++) {
      const rzad: Komorka[] = [];
      for (let j = 0; j < rozmiar; j++) {
        rzad.push({
          maMine: false,
          jestOdkryta: false,
          jestOflagowana: false,
          sasiednieMiny: 0,
          rzad: i,
          kolumna: j
        });
      }
      nowaPlansza.push(rzad);
    }
    return nowaPlansza;
  }

  private rozmiescMiny(plansza: Komorka[][], bezpiecznyRzad: number, bezpiecznaKolumna: number): void {
    let rozmieszczoneMiny = 0;
    const rozmiar = this.rozmiarPlanszy();
    const miny = this.liczbaMin();

    while (rozmieszczoneMiny < miny) {
      const rzad = Math.floor(Math.random() * rozmiar);
      const kolumna = Math.floor(Math.random() * rozmiar);

      const jestBezpieczna = rzad === bezpiecznyRzad && kolumna === bezpiecznaKolumna;

      if (!plansza[rzad][kolumna].maMine && !jestBezpieczna) {
        plansza[rzad][kolumna].maMine = true;
        rozmieszczoneMiny++;
      }
    }
  }

  private obliczLiczbeSasiadujacychMin(plansza: Komorka[][]): void {
    const rozmiar = this.rozmiarPlanszy();
    for (let i = 0; i < rozmiar; i++) {
      for (let j = 0; j < rozmiar; j++) {
        if (!plansza[i][j].maMine) {
          let licznik = 0;
          for (let przesuniecieRzedu = -1; przesuniecieRzedu <= 1; przesuniecieRzedu++) {
            for (let przesuniecieKolumny = -1; przesuniecieKolumny <= 1; przesuniecieKolumny++) {
              if (przesuniecieRzedu === 0 && przesuniecieKolumny === 0) continue;

              const nowyRzad = i + przesuniecieRzedu;
              const nowaKolumna = j + przesuniecieKolumny;

              if (
                nowyRzad >= 0 && nowyRzad < rozmiar &&
                nowaKolumna >= 0 && nowaKolumna < rozmiar &&
                plansza[nowyRzad][nowaKolumna].maMine
              ) {
                licznik++;
              }
            }
          }
          plansza[i][j].sasiednieMiny = licznik;
        }
      }
    }
  }

  private odkryjSasiadow(komorka: Komorka, plansza: Komorka[][]): void {
    const rozmiar = this.rozmiarPlanszy();
    for (let przesuniecieRzedu = -1; przesuniecieRzedu <= 1; przesuniecieRzedu++) {
      for (let przesuniecieKolumny = -1; przesuniecieKolumny <= 1; przesuniecieKolumny++) {
        if (przesuniecieRzedu === 0 && przesuniecieKolumny === 0) continue;

        const nowyRzad = komorka.rzad + przesuniecieRzedu;
        const nowaKolumna = komorka.kolumna + przesuniecieKolumny;

        if (
          nowyRzad >= 0 && nowyRzad < rozmiar &&
          nowaKolumna >= 0 && nowaKolumna < rozmiar
        ) {
          this.odkryjLogike(plansza[nowyRzad][nowaKolumna], plansza);
        }
      }
    }
  }
  
  private sprawdzCzyWygrana(plansza: Komorka[][]): void {
    const liczbaKomorekBezMin = this.rozmiarPlanszy() * this.rozmiarPlanszy() - this.liczbaMin();
    let odkryteKomorki = 0;
    plansza.forEach(rzad => rzad.forEach(komorka => {
      if (komorka.jestOdkryta && !komorka.maMine) {
        odkryteKomorki++;
      }
    }));

    if (odkryteKomorki === liczbaKomorekBezMin) {
      this.statusGry.set('wygrana');
    }
  }

  private odkryjWszystkieMiny(plansza: Komorka[][]): void {
    plansza.forEach(rzad => rzad.forEach(komorka => {
      if (komorka.maMine) {
        komorka.jestOdkryta = true;
      }
    }));
  }
}
