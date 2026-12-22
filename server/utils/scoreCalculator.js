const calculateScore = (balls) => {
    let totalRuns = 0;
    let totalWickets = 0;
    let legalBalls = 0;
    let totalExtras = 0;

    for (const ball of balls) {
        totalRuns += ball.runs + ball.extras;

        if (ball.wicket) {
            totalWickets++;
        }

        totalExtras += ball.extras;

        // Wide and no-ball are not legal deliveries
        if (ball.deliveryType === "legal") {
            legalBalls++;
        }
    }

    const overs = Math.floor(legalBalls / 6);
    const ballsInOver = legalBalls % 6;

    return {
        totalRuns,
        totalWickets,
        overs: `${overs}.${ballsInOver}`,
        totalExtras
    };
};

module.exports = calculateScore;
