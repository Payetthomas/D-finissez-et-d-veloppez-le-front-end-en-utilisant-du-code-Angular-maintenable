import { ChangeDetectionStrategy, Component, computed, effect } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Indicator } from '../../models/indicator.model';
import { DataService } from '../../services/data.service';
import { HeaderComponent } from '../../components/header/header.component';
import { MedalsLineChartComponent } from '../../components/medals-line-chart/medals-line-chart.component';

@Component({
  selector: 'app-country-detail',
  templateUrl: './country-detail.component.html',
  styleUrl: './country-detail.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderComponent, MedalsLineChartComponent, RouterLink],
})
export class CountryDetailComponent {
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  status = this.dataService.status;

  olympic = computed(() => this.dataService.olympics().find((olympic) => olympic.id === this.id));

  title = computed(() => this.olympic()?.country ?? 'Country details');

  participations = computed(() => this.olympic()?.participations ?? []);

  years = computed(() => this.participations().map((participation) => participation.year));

  medals = computed(() => this.participations().map((participation) => participation.medalsCount));

  indicators = computed<Indicator[]>(() => {
    const olympic = this.olympic();
    if (!olympic) {
      return [];
    }
    return [
      { label: 'Number of entries', value: olympic.participations.length },
      { label: 'Total Number of medals', value: this.dataService.getTotalMedals(olympic) },
      { label: 'Total Number of athletes', value: this.dataService.getTotalAthletes(olympic) },
    ];
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService
  ) {
    effect(() => {
      if (this.status() === 'loaded' && !this.olympic()) {
        this.router.navigate(['/not-found']);
      }
    });
  }
}
