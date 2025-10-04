import { PartialType, OmitType, IntersectionType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends IntersectionType(
    PartialType(OmitType(CreateUserDto, ['role'] as const))
) {}
