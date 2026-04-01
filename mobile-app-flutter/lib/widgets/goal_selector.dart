import 'package:flutter/material.dart';

class GoalSelector extends StatefulWidget {
  final String title;
  final String selectedGoal;
  final List<String> goals;
  final ValueChanged<String>? onGoalChanged;

  const GoalSelector({
    super.key,
    required this.title,
    required this.selectedGoal,
    required this.goals,
    this.onGoalChanged,
  });

  @override
  State<GoalSelector> createState() => _GoalSelectorState();
}

class _GoalSelectorState extends State<GoalSelector> {
  late String _selectedGoal;

  @override
  void initState() {
    super.initState();
    _selectedGoal = widget.selectedGoal;
  }

  @override
  void didUpdateWidget(covariant GoalSelector oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.selectedGoal != widget.selectedGoal) {
      _selectedGoal = widget.selectedGoal;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(15),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withValues(alpha: 0.1),
            blurRadius: 10,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            widget.title,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
              color: Colors.black87,
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              border: Border.all(color: Colors.grey.shade300),
              borderRadius: BorderRadius.circular(8),
            ),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<String>(
                value: _selectedGoal,
                isExpanded: true,
                icon: const Icon(Icons.arrow_drop_down),
                items: widget.goals.map((goal) {
                  return DropdownMenuItem<String>(
                    value: goal,
                    child: Row(
                      children: [
                        const Icon(Icons.emoji_events, color: Colors.orange),
                        const SizedBox(width: 8),
                        Text(goal),
                      ],
                    ),
                  );
                }).toList(),
                onChanged: (newValue) {
                  if (newValue != null) {
                    setState(() {
                      _selectedGoal = newValue;
                    });
                    widget.onGoalChanged?.call(newValue);
                  }
                },
              ),
            ),
          ),
        ],
      ),
    );
  }
}
