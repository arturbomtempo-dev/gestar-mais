import { SetMetadata } from '@nestjs/common';

export const CheckOwnership = (paramName: string) => SetMetadata('ownership', paramName);
