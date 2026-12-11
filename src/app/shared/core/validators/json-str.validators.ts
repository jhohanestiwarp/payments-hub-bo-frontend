import { AbstractControl, ValidationErrors } from '@angular/forms';

export class JsonStrValidators {
    static validate(control: AbstractControl): ValidationErrors | null {
        const value = control.value;
        const context = {
            value,
            invalidJson: { es: ``, en: ``, }
        };
        if (typeof value !== 'string') {
            context.invalidJson = {
                es: 'Valor no textual',
                en: 'Non-textual value'
            };
            return context;
        }
        try {
            JSON.parse(value);
            return null; // válido
        } catch (error: any) {
            context.invalidJson = {
                es: `Valor no parseable como JSON: ${error.message}`,
                en: `Value not parseable as JSON: ${error.message}`,
            };
            return context; // inválido
        }
    }
    static boolean(control: AbstractControl): ValidationErrors | null {
        const notJson = JsonStrValidators.validate(control);
        if (notJson) return notJson;
        const value = control.value;
        if (value === "true" || value === "false") {
            return null; // válido
        }
        return {
            value,
            invalidBoolean: {
                es: 'Valor booleano no v\u00E1lido en JSON',
                en: 'Invalid boolean value in JSON'
            }
        };
    }
    static array(control: AbstractControl): ValidationErrors | null {
        const notJson = JsonStrValidators.validate(control);
        if (notJson) return notJson;
        const value = String(control.value).trim();
        const hasBrackets = value && value.startsWith('[') && value.endsWith(']');
        if (!hasBrackets) {
            return {
                value,
                invalidArray: {
                    es: 'JSON no es un arreglo',
                    en: 'JSON is not an array',
                }
            };
        }
        return null; // válido
    }
    static object(control: AbstractControl): ValidationErrors | null {
        const notJson = JsonStrValidators.validate(control);
        if (notJson) return notJson;
        const value = String(control.value).trim();
        const hasBrackets = value && value.startsWith('{') && value.endsWith('}');
        if (!hasBrackets) {
            return {
                value,
                invalidObject: {
                    es: 'JSON no es un objeto',
                    en: 'JSON is not an object',
                }
            };
        }
        return null; // válido
    }
}