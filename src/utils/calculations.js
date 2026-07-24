export function calculateCompletionRate(
    completed,
    total
) {

    if (!total) return 0;


    return Math.round(
        (completed / total) * 100
    );

}



export function calculateWeeklyScore(
    habits
) {

    let completed = 0;

    let possible = 0;


    habits.forEach(habit => {


        possible += 7;


        const days =
            habit.completions || [];


        const lastWeek =
            days.filter(c => c.completed)
                .length;


        completed += Math.min(
            lastWeek,
            7
        );


    });



    if (!possible) return 0;


    return Math.round(
        (completed / possible) * 100
    );

}




export function calculateTotalCompletions(
    habits
) {

    return habits.reduce(
        (total, habit) =>
            total +
            (habit.total || 0),
        0
    );

}




export function calculateBestStreak(
    habits
) {

    return Math.max(
        0,
        ...habits.map(
            h => h.streak || 0
        )
    );

}




export function calculateActiveDays(
    habits
) {

    const dates = new Set();


    habits.forEach(habit => {

        habit.completions?.forEach(c => {

            if (c.completed) {

                dates.add(
                    c.date.slice(0,10)
                );

            }

        });

    });


    return dates.size;

}