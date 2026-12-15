"use client";

import { Calendar, DateField, DatePicker, Label } from "@heroui/react";
import { fromDate, getLocalTimeZone, type ZonedDateTime } from "@internationalized/date";

interface DateTimeInputProps {
  label: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
}

/** Fecha y hora en la zona horaria del navegador, con calendario propio. */
export function DateTimeInput({ label, value, onChange }: DateTimeInputProps) {
  return (
      <DatePicker
        className="flex w-full flex-col gap-1.5"
        granularity="minute"
        hideTimeZone
        value={value ? fromDate(value, getLocalTimeZone()) : null}
        onChange={(next: ZonedDateTime | null) => onChange(next ? next.toDate() : null)}
        placeholderValue={fromDate(new Date(), getLocalTimeZone()).set({ hour: 15, minute: 0, second: 0, millisecond: 0 })}
      >
        <Label>{label}</Label>
        <DateField.Group fullWidth>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DateField.Suffix>
            <DatePicker.Trigger>
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
        <DatePicker.Popover>
          <Calendar aria-label={label}>
            <Calendar.Header>
              <Calendar.Heading />
              <Calendar.NavButton slot="previous" />
              <Calendar.NavButton slot="next" />
            </Calendar.Header>
            <Calendar.Grid>
              <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
              <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
            </Calendar.Grid>
          </Calendar>
        </DatePicker.Popover>
      </DatePicker>
  );
}
