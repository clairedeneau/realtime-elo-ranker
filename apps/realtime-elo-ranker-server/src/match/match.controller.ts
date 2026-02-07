import { Controller, Post, Body } from '@nestjs/common';
import { MatchService } from './match.service';
import { MatchResultDto } from './dto/match-result.dto';

@Controller('match')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Post()
  async postMatchResult(@Body() matchResult: MatchResultDto) {
    return this.matchService.processMatch(matchResult);
  }
}
