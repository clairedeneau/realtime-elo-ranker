"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchService = void 0;
const common_1 = require("@nestjs/common");
const player_service_1 = require("../player/player.service");
const ranking_service_1 = require("../ranking/ranking.service");
const K_FACTOR = 32;
let MatchService = class MatchService {
    playerService;
    rankingService;
    constructor(playerService, rankingService) {
        this.playerService = playerService;
        this.rankingService = rankingService;
    }
    async processMatch(matchResult) {
        const { winner, loser, draw } = matchResult;
        const winnerPlayer = await this.playerService.findOne(winner);
        const loserPlayer = await this.playerService.findOne(loser);
        if (!winnerPlayer) {
            throw new common_1.UnprocessableEntityException({
                code: 422,
                message: `Player '${winner}' does not exist`,
            });
        }
        if (!loserPlayer) {
            throw new common_1.UnprocessableEntityException({
                code: 422,
                message: `Player '${loser}' does not exist`,
            });
        }
        const { newWinnerRank, newLoserRank } = this.calculateElo(winnerPlayer.rank, loserPlayer.rank, draw || false);
        await this.playerService.updateRank(winner, newWinnerRank);
        await this.playerService.updateRank(loser, newLoserRank);
        this.rankingService.updatePlayerRank(winner, newWinnerRank);
        this.rankingService.updatePlayerRank(loser, newLoserRank);
        return {
            winner: { id: winner, rank: newWinnerRank },
            loser: { id: loser, rank: newLoserRank },
        };
    }
    calculateElo(winnerRank, loserRank, isDraw) {
        const expectedWinner = 1 / (1 + Math.pow(10, (loserRank - winnerRank) / 400));
        const expectedLoser = 1 / (1 + Math.pow(10, (winnerRank - loserRank) / 400));
        let actualWinner;
        let actualLoser;
        if (isDraw) {
            actualWinner = 0.5;
            actualLoser = 0.5;
        }
        else {
            actualWinner = 1;
            actualLoser = 0;
        }
        const newWinnerRank = Math.round(winnerRank + K_FACTOR * (actualWinner - expectedWinner));
        const newLoserRank = Math.round(loserRank + K_FACTOR * (actualLoser - expectedLoser));
        return { newWinnerRank, newLoserRank };
    }
};
exports.MatchService = MatchService;
exports.MatchService = MatchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [player_service_1.PlayerService,
        ranking_service_1.RankingService])
], MatchService);
//# sourceMappingURL=match.service.js.map