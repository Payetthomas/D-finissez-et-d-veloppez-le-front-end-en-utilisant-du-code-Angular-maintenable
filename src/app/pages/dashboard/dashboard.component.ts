import { Component, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Indicator } from '../../models/indicator.model';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  title = 'Medals per Country';

  status = this.dataService.status;

  summaries = computed(() =>
    this.dataService.olympics().map((olympic) => ({
      id: olympic.id,
      country: olympic.country,
      medals: this.dataService.getTotalMedals(olympic),
    }))
  );

  countries = computed(() => this.summaries().map((summary) => summary.country));

  medals = computed(() => this.summaries().map((summary) => summary.medals));

  indicators = computed<Indicator[]>(() => {
    if (this.status() !== 'loaded') {
      return [];
    }
    return [
      { label: 'Number of countries', value: this.summaries().length },
      { label: 'Number of JOs', value: this.dataService.getNumberOfJOs(this.dataService.olympics()) },
    ];
  });

  constructor(private dataService: DataService, private router: Router) {}

  retry(): void {
    this.dataService.load();
  }

  onCountrySelected(index: number): void {
    const summary = this.summaries()[index];
    if (summary) {
      this.router.navigate(['country', summary.id]);
    }
  }
}