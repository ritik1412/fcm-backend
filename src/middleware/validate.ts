import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../lib/errors';

interface ValidationRule {
  field: string;
  required?: boolean;
  minLength?: number;
  type?: 'string';
}

export function validate(rules: ValidationRule[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const missing: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];

      if (rule.required && (!value || typeof value !== 'string' || !value.trim())) {
        missing.push(rule.field);
        continue;
      }

      if (value && rule.minLength && typeof value === 'string' && value.trim().length < rule.minLength) {
        missing.push(`${rule.field} (min ${rule.minLength} chars)`);
        continue;
      }
    }

    if (missing.length > 0) {
      return next(new ValidationError(`Missing or invalid fields: ${missing.join(', ')}`, missing));
    }

    next();
  };
}
