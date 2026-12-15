import { Component, inject, OnInit } from '@angular/core';

import { BookingService } from '../../service/booking/booking.service';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { FormsModule } from '@angular/forms';

import { getISOWeek } from 'date-fns';

import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { en_US, NzI18nService, ta_IN, zh_CN } from 'ng-zorro-antd/i18n';

import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { validateEmail } from '../../../environment';

import { InputTextModule } from 'primeng/inputtext';
import { ITours, TourService } from '../../service/tour/tours.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TaxiService } from '../../service/Taxi/taxi.service';

import { NavigationComponent } from '../../shared/navigation/navigation';

@Component({
  selector: 'app-taxi-booking',
  imports: [
    NzInputModule,
    NzButtonModule,
    NzDatePickerModule,
    FormsModule,
    NzSelectModule,
    NzIconModule,

    ToastModule,
    InputTextModule,

    NavigationComponent,
  ],
  templateUrl: './taxi-booking.html',
  styleUrl: './taxi-booking.css',
})
export class TaxiBookingComponent implements OnInit {


  booking: any;

  tour: any;
  taxi: any;
  allTaxi: any;

  browserId: any;

  private messageService = inject(MessageService);
  private router = inject(Router);
  private sending = false;

  firstname: string = '';
  lastname: string = '';
  email: string = '';
  phone: string = '';
  passengers: number = 1;
  serviceType: string = '';
  taxiType: string = 'default';

  pickupLocation: string = '';
  specialRequests: boolean = false;

  plainFooter = 'plain extra footer';
  footerRender = (): string => 'extra footer';

  date: any;

  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private bookingservice: BookingService,
    private taxiservice: TaxiService,
    private activatedRoute: ActivatedRoute
  ) { }


  ngOnInit(): void {
    this.booking = this.bookingservice;
    this.taxi = this.taxiservice.allTours;

    //get id from browser
    this.activatedRoute.paramMap.subscribe(params => {
      const id = params.get("booking_id");
      this.browserId = id;
    });

    this.taxiservice.getAllTaxiEvent.subscribe((data) => {
      this.taxi = data.filter(taxi => taxi._id == this.browserId);
      this.taxiType = this.taxi[0].name ? this.taxi[0].name : 'default';

    });

    this.allTaxi = this.taxi


    this.taxiservice.onGetTaxiEvent(this.taxi)

  }

  // When server type is Taxi
  onTaxiServiceSubmit() {
    const build = {
      firstname: this.firstname,
      lastname: this.lastname,
      email: this.email,
      phonenumber: this.phone,
      maxPersons: this.passengers,
      serviceType: 'taxi',
      taxiType: this.taxiType,
      startDate: this.date,
      endDate: this.date,
      createdAt: this.date ? new Date(this.date) : new Date()

    };

    // Validate Data

    if (!build.firstname || !build.lastname) {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Incomplete Name Fields!', styleClass: 'blue' });
    }

    if (!validateEmail(build.email)) {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid Email' });
    }

    if (!build.phonenumber && build.phonenumber.length >= 5) {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Phone Number Field Invalid!' });
    }

    if (!build.startDate) {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Date field Empty!' });
    }

    if (build.maxPersons < 1) {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid Persons!' });
    }

    if (build.serviceType == 'default') {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid Service type!' });
    }

    if (build.taxiType == 'default') {
      return this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Taxi Type is Empty!' });
    }


    if (this.sending) {
      return;
    }
    this.sending = true;

    this.bookingservice.createTaxiBooking(build).subscribe((data) => {
      this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Booking Sent!' });
      setTimeout(() => this.router.navigateByUrl('/home'), 3000);
    }, (error) => {
      this.sending = false;
      console.log(error)
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Booking not sent. Please try again.' });
    });

  };

  // Events

  onChange(result: Date): void {
    console.log('onChange: ', result);
  }

  onTaxiTypeChange(data: any) {
    this.taxiType = data
  }

}
