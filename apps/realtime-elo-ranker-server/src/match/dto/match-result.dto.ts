import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class MatchResultDto {
  @IsString()
  @IsNotEmpty()
  winner: string;

  @IsString()
  @IsNotEmpty()
  loser: string;

  @IsBoolean()
  @IsOptional()
  draw?: boolean;
}
