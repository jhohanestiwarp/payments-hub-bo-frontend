import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { CustomValidators } from '../custom.validators';
import { IEnvironment } from '../../interfaces';

describe('CustomValidators', () => {
	let control: AbstractControl;

	beforeEach(() => {
		jest.clearAllMocks();
		control = new FormControl(undefined);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('setConfig', () => {
		it('should set emailPattern and urlRegExp from config', () => {
			const config: IEnvironment = {
				regexEmail: '^[a-z]+@[a-z]+\\.[a-z]{2,3}$',
				regexUrl: '^(https?:\\/\\/)?([\\w-]+(\\.[\\w-]+)+)(:[0-9]{1,5})?(\\/\\S*)?$',
			} as any;
			CustomValidators.setConfig(config);
			expect(CustomValidators.emailPattern).toBe(config.regexEmail);
			expect(CustomValidators.urlRegExp).toEqual(new RegExp(config.regexUrl));
		});
		it('should not change patterns if config is null', () => {
			const defaultEmailPattern = CustomValidators.emailPattern;
			const defaultUrlRegExp = CustomValidators.urlRegExp;
			CustomValidators.setConfig(null);
			expect(CustomValidators.emailPattern).toBe(defaultEmailPattern);
			expect(CustomValidators.urlRegExp).toBe(defaultUrlRegExp);
		});
		it('should not change patterns if config has no regexEmail or regexUrl', () => {
			const defaultEmailPattern = CustomValidators.emailPattern;
			const defaultUrlRegExp = CustomValidators.urlRegExp;
			const config: IEnvironment = {} as any;
			CustomValidators.setConfig(config);
			expect(CustomValidators.emailPattern).toBe(defaultEmailPattern);
			expect(CustomValidators.urlRegExp).toBe(defaultUrlRegExp);
		});
	});

	describe('required', () => {
		it.each([
			{ value: '', expected: { required: { es: 'El campo es obligatorio', en: 'Field is required' } } },
			{ value: null, expected: { required: { es: 'El campo es obligatorio', en: 'Field is required' } } },
			{ value: undefined, expected: { required: { es: 'El campo es obligatorio', en: 'Field is required' } } },
			{ value: 'abc', expected: null },
			{ value: 0, expected: null },
		])('should validate required for $value', ({ value, expected }) => {
			control.setValue(value);
			expect(CustomValidators.required(control)).toEqual(expected);
		});
	});

	describe('minLength', () => {
		it('should return null if value length >= minLength', () => {
			control.setValue('abcde');
			expect(CustomValidators.minLength(3)(control)).toBeNull();
		});
		it('should return error if value length < minLength', () => {
			control.setValue('ab');
			expect(CustomValidators.minLength(3)(control)).toEqual({ minlength: { es: 'Debe tener 3 caracteres ' } });
		});
	});

	describe('maxLength', () => {
		it('should return null if value length <= maxLength', () => {
			control.setValue('abc');
			expect(CustomValidators.maxLength(5)(control)).toBeNull();
		});
		it('should return error if value length > maxLength', () => {
			control.setValue('abcdef');
			expect(CustomValidators.maxLength(5)(control)).toEqual({ maxlength: { es: 'El l\u00EDmite es 5 caracteres' } });
		});
	});

	describe('min', () => {
		it('should return null if value >= min', () => {
			control.setValue(10);
			expect(CustomValidators.min(5)(control)).toBeNull();
		});
		it('should return error if value < min', () => {
			control.setValue(2);
			expect(CustomValidators.min(5)(control)).toEqual({ min: { es: 'El valor m\u00EDnimo permitido es 5' } });
		});
	});

	describe('max', () => {
		it('should return null if value <= max', () => {
			control.setValue(3);
			expect(CustomValidators.max(5)(control)).toBeNull();
		});
		it('should return error if value > max', () => {
			control.setValue(10);
			expect(CustomValidators.max(5)(control)).toEqual({ max: { es: 'El valor m\u00E1ximo permitido es 5' } });
		});
	});

	describe('integerOnly', () => {
		it('should return null for valid integer', () => {
			control.setValue(5);
			expect(CustomValidators.integerOnly()(control)).toBeNull();
		});
		it('should return error for non-integer', () => {
			control.setValue(5.5);
			expect(CustomValidators.integerOnly()(control)).toEqual({ integerOnly: true });
		});
		it('should return null for empty value', () => {
			control.setValue(undefined);
			expect(CustomValidators.integerOnly()(control)).toBeNull();
		});
	});

	describe('mobile', () => {
		it('should return null for valid mobile', () => {
			control.setValue('1234567890');
			expect(CustomValidators.mobile(control)).toBeNull();
		});
		it('should return error for invalid mobile', () => {
			control.setValue('12345');
			expect(CustomValidators.mobile(control)).toEqual({ mobile: { es: 'El tel\u00E9fono es inv\u00E1lido' } });
		});
		it('should return null for empty value', () => {
			control.setValue('');
			expect(CustomValidators.mobile(control)).toBeNull();
		});
	});

	describe('identity', () => {
		it('should return null for valid identity', () => {
			control.setValue('123456789');
			expect(CustomValidators.identity(control)).toBeNull();
			control.setValue('12345678901');
			expect(CustomValidators.identity(control)).toBeNull();
		});
		it('should return error for invalid identity', () => {
			control.setValue('abc');
			expect(CustomValidators.identity(control)).toEqual({ mobile: { es: 'La identificaci\u00F3n no es inv\u00E1lida' } });
		});
		it('should return null for empty value', () => {
			control.setValue('');
			expect(CustomValidators.identity(control)).toBeNull();
		});
	});

	describe('requiredTrueCheckBox', () => {
		it('should return null if any value.checked is true', () => {
			control.setValue([{ checked: false }, { checked: true }]);
			expect(CustomValidators.requiredTrueCheckBox(control)).toBeNull();
		});
		it('should return error if none checked', () => {
			control.setValue([{ checked: false }, { checked: false }]);
			expect(CustomValidators.requiredTrueCheckBox(control)).toEqual({ maxlength: { es: 'Debe tener uno seleccionado' } });
		});
	});

	describe('onlyNumber', () => {
		it('should return null for valid number', () => {
			control.setValue('12345');
			expect(CustomValidators.onlyNumber(control)).toBeNull();
		});
		it('should return error for invalid number', () => {
			control.setValue('12a45');
			expect(CustomValidators.onlyNumber(control)).toEqual({ onlyNumber: { es: 'Valor num\u00E9rico invalido' } });
		});
		it('should return null for empty value', () => {
			control.setValue('');
			expect(CustomValidators.onlyNumber(control)).toBeNull();
		});
	});

	describe('positiveDecimal', () => {
		it('should return null for valid positive decimal', () => {
			control.setValue('123.45');
			expect(CustomValidators.positiveDecimal({ maxDecimalPlaces: 2 })(control)).toBeNull();
		});
		it('should return error for negative value', () => {
			control.setValue('-123.45');
			expect(CustomValidators.positiveDecimal({ maxDecimalPlaces: 2 })(control)).toEqual({ value: '-123.45', positiveDecimal: { es: 'No es positivo' } });
		});
		it('should return error for too many decimals', () => {
			control.setValue('123.456');
			expect(CustomValidators.positiveDecimal({ maxDecimalPlaces: 2 })(control)).toEqual({ value: '123.456', positiveDecimal: { es: 'M\u00E1ximo 2 decimales' } });
		});
		it('should return error for non-numeric', () => {
			control.setValue('abc');
			expect(CustomValidators.positiveDecimal({ maxDecimalPlaces: 2 })(control)).toEqual({ value: 'abc', positiveDecimal: { es: 'Valor no num\u00E9rico' } });
		});
		it('should return null for empty value', () => {
			control.setValue('');
			expect(CustomValidators.positiveDecimal({ maxDecimalPlaces: 2 })(control)).toBeNull();
		});
	});

	describe('urlPattern', () => {
		it('should return null for empty value', () => {
			control.setValue('');
			expect(CustomValidators.urlPattern(control)).toBeNull();
		});
		it('should return null for valid url', () => {
			control.setValue('https://example.com');
			expect(CustomValidators.urlPattern(control)).toBeNull();
		});
		it('should return error for invalid url', () => {
			control.setValue('invalid-url');
			expect(CustomValidators.urlPattern(control)).toEqual({ urlPattern: { es: 'URL inv\u00E1lida' } });
		});
	});

	describe('regexp', () => {
		it('should return null for valid regexp', () => {
			control.setValue('^abc$');
			expect(CustomValidators.regexp(control)).toBeNull();
		});
		it('should return error for invalid regexp', () => {
			control.setValue('[');
			const result = CustomValidators.regexp(control);
			expect(result).toHaveProperty('invalidJson');
			expect(result && result['invalidJson'].es).toMatch(/Valor no es v\u00E1lido como expresi\u00F3n regular/);
		});
		it('should return error for non-string value', () => {
			control.setValue(123);
			expect(CustomValidators.regexp(control)).toEqual({ value: 123, invalidJson: { es: 'Valor no textual', en: 'Non-textual value' } });
		});
	});

	describe('requiredIfOthersHasValue', () => {
		it('should return error if other controls have value and current is empty', () => {
			const parent = new FormGroup({
				other: new FormControl('value'),
				control,
			});
			control.setValue('');
			const validator = CustomValidators.requiredIfOthersHasValue('other');
			expect(validator(control)).toEqual({ required: true });
		});
		it('should return null if other controls are empty', () => {
			const parent = new FormGroup({
				other: new FormControl(''),
				control,
			});
			control.setValue('');
			const validator = CustomValidators.requiredIfOthersHasValue(['other']);
			expect(validator(control)).toBeNull();
		});
		it('should return null if current control has value', () => {
			const parent = new FormGroup({
				other: new FormControl(''),
				control,
			});
			control.setValue('something');
			const validator = CustomValidators.requiredIfOthersHasValue('other');
			expect(validator(control)).toBeNull();
		});
	});
});
