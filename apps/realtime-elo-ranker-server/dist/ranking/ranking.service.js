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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RankingService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const player_entity_1 = require("../player/player.entity");
let RankingService = class RankingService {
    eventEmitter;
    playerRepository;
    ranking = [];
    constructor(eventEmitter, playerRepository) {
        this.eventEmitter = eventEmitter;
        this.playerRepository = playerRepository;
    }
    async onModuleInit() {
        const players = await this.playerRepository.find();
        this.ranking = players
            .map((p) => ({ id: p.id, rank: p.rank }))
            .sort((a, b) => b.rank - a.rank);
    }
    getRanking() {
        return [...this.ranking].sort((a, b) => b.rank - a.rank);
    }
    addPlayer(player) {
        this.ranking.push(player);
        this.ranking.sort((a, b) => b.rank - a.rank);
        this.emitRankingUpdate(player);
    }
    updatePlayerRank(playerId, newRank) {
        const playerIndex = this.ranking.findIndex((p) => p.id === playerId);
        if (playerIndex !== -1) {
            this.ranking[playerIndex].rank = newRank;
            this.ranking.sort((a, b) => b.rank - a.rank);
            this.emitRankingUpdate({ id: playerId, rank: newRank });
        }
    }
    emitRankingUpdate(player) {
        const update = {
            type: 'RankingUpdate',
            player,
        };
        this.eventEmitter.emit('ranking.update', update);
    }
    getEventEmitter() {
        return this.eventEmitter;
    }
};
exports.RankingService = RankingService;
exports.RankingService = RankingService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(player_entity_1.Player)),
    __metadata("design:paramtypes", [event_emitter_1.EventEmitter2,
        typeorm_2.Repository])
], RankingService);
//# sourceMappingURL=ranking.service.js.map