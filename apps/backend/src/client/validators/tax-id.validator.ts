import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const CIN_REGEX = /^[U|L][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
const TAN_REGEX = /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/;

@ValidatorConstraint({ async: false })
export class IsPanConstraint implements ValidatorConstraintInterface {
  validate(value: any) {
    return typeof value === 'string' && PAN_REGEX.test(value);
  }
  defaultMessage() {
    return 'Invalid PAN format. Must match standard 10-character Indian PAN (e.g. ABCDE1234F).';
  }
}

@ValidatorConstraint({ async: false })
export class IsGstinConstraint implements ValidatorConstraintInterface {
  validate(value: any) {
    return typeof value === 'string' && GSTIN_REGEX.test(value);
  }
  defaultMessage() {
    return 'Invalid GSTIN format. Must match standard 15-character Indian GSTIN (e.g. 22AAAAA0000A1Z5).';
  }
}

@ValidatorConstraint({ async: false })
export class IsCinConstraint implements ValidatorConstraintInterface {
  validate(value: any) {
    return typeof value === 'string' && CIN_REGEX.test(value);
  }
  defaultMessage() {
    return 'Invalid CIN format. Must match standard 21-character Corporate Identification Number.';
  }
}

@ValidatorConstraint({ async: false })
export class IsTanConstraint implements ValidatorConstraintInterface {
  validate(value: any) {
    return typeof value === 'string' && TAN_REGEX.test(value);
  }
  defaultMessage() {
    return 'Invalid TAN format. Must match standard 10-character Tax Deduction Account Number.';
  }
}

export function IsPAN(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPanConstraint,
    });
  };
}

export function IsGSTIN(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsGstinConstraint,
    });
  };
}

export function IsCIN(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsCinConstraint,
    });
  };
}

export function IsTAN(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsTanConstraint,
    });
  };
}
