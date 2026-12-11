import { HttpParams } from "@angular/common/http";

export function buildHttpParamsHelper<T extends Record<string, any>>(params: T): HttpParams {
  let httpParams = new HttpParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      httpParams = httpParams.set(key, value.toString());
    }
  });
  return httpParams;
}
