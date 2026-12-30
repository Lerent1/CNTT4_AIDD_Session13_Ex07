import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {filterBookingsByStatus} from '../src/bookingFilter.js';

describe('filterBookingsByStatus', () => {
  const sample = [
    {id: 1, title: 'Họp sáng', status: 'booked'},
    {id: 2, title: 'Họp chiều', status: 'cancelled'},
    {id: 3, title: 'Review sprint', status: 'booked'},
  ];

  it('returns all bookings when filter is all', () => {
    assert.deepEqual(
      filterBookingsByStatus(sample, 'all').map((b) => b.id),
      [1, 2, 3],
    );
  });

  it('filters booked and cancelled bookings accurately', () => {
    assert.deepEqual(
      filterBookingsByStatus(sample, 'booked').map((b) => b.id),
      [1, 3],
    );
    assert.deepEqual(
      filterBookingsByStatus(sample, 'cancelled').map((b) => b.id),
      [2],
    );
  });

  it('reflects status change immediately after cancelling a booking', () => {
    const afterCancel = sample.map((item) => (item.id === 1 ? {...item, status: 'cancelled'} : item));
    assert.deepEqual(
      filterBookingsByStatus(afterCancel, 'booked').map((b) => b.id),
      [3],
    );
    assert.deepEqual(
      filterBookingsByStatus(afterCancel, 'cancelled').map((b) => b.id),
      [1, 2],
    );
  });
});
