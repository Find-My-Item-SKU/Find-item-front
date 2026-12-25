part of 'main.dart';

class Explore extends StatefulWidget {
  const Explore(this.board, this.map, this.filters, {super.key});
  final Board board;
  final bool map;
  final ExploreFilters filters;
  @override
  State<Explore> createState() => _ExploreState();
}

class ExploreFilters {
  String query = '', type = '전체';
  int radius = 500, category = -1;
  DateTime? date;
}

class _ExploreState extends State<Explore> {
  late final filters = widget.filters;

  @override
  Widget build(BuildContext context) {
    final board = widget.board;
    final query = filters.query.trim().toLowerCase();
    final type = filters.type;
    final date = filters.date;
    final radius = filters.radius;
    final category = filters.category;
    final results = board.items
        .where(
          (i) =>
              i.stage != Stage.pending &&
              i.stage != Stage.done &&
              (type == '전체' || i.found == (type == '습득물')) &&
              (widget.map
                  ? i.distance <= radius
                  : (category < 0 || i.category == category) &&
                        (date == null || DateUtils.isSameDay(date, i.date)) &&
                        '${i.name} ${i.location}'.toLowerCase().contains(
                          query,
                        )),
        )
        .toList();
    return itemFeed(
      board,
      results,
      white: true,
      header: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          section('', [
            if (widget.map)
              Row(
                children: [
                  Expanded(child: label('캠퍼스 지도')),
                  TextButton.icon(
                    onPressed: () => push(context, Alerts(board)),
                    icon: const Icon(Icons.notifications_none, size: 17),
                    label: const Text('근처 알림 설정'),
                  ),
                ],
              )
            else
              TextFormField(
                initialValue: filters.query,
                decoration: const InputDecoration(
                  prefixIcon: Icon(Icons.search),
                  hintText: '물품명 또는 장소 검색',
                ),
                onChanged: (v) => setState(() => filters.query = v),
              ),
            gap,
            Wrap(
              spacing: 6,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                for (final t in ['전체', '습득물', '분실물'])
                  ChoiceChip(
                    label: Text(t),
                    selected: type == t,
                    onSelected: (_) => setState(() => filters.type = t),
                  ),
                if (widget.map)
                  PopupMenuButton<int>(
                    onSelected: (r) => setState(() => filters.radius = r),
                    itemBuilder: (_) => [
                      for (final r in [100, 300, 500, 1000])
                        PopupMenuItem(value: r, child: Text('반경 ${r}m')),
                    ],
                    child: Chip(label: Text('반경 ${radius}m')),
                  ),
              ],
            ),
            if (widget.map) ...[
              gap,
              CampusMap(
                results: results,
                radius: radius,
                open: (i) => push(context, Detail(board, i)),
              ),
              gap,
              Wrap(
                spacing: 14,
                children: [
                  Text('● 습득물', style: style(12, blue)),
                  Text('● 분실물', style: style(12, red)),
                  Text('● 보관 장소', style: style(12, green)),
                ],
              ),
              gap,
              link(
                Icons.notifications_none,
                '근처 등록 카테고리 새 글 알림',
                '반경 ${board.radius}m · ${board.alertCategories.map((n) => categories[n]).join(", ")}',
                () => push(context, Alerts(board)),
                color: mint,
              ),
            ] else
              Row(
                children: [
                  Expanded(
                    child: DropdownButton<int>(
                      isExpanded: true,
                      value: category,
                      items: [
                        const DropdownMenuItem(
                          value: -1,
                          child: Text('전체 카테고리'),
                        ),
                        for (final n in categories.indexed)
                          DropdownMenuItem(value: n.$1, child: Text(n.$2)),
                      ],
                      onChanged: (n) => setState(() => filters.category = n!),
                    ),
                  ),
                  TextButton(
                    onPressed: () async {
                      if (date != null) {
                        setState(() => filters.date = null);
                        return;
                      }
                      final picked = await showDatePicker(
                        context: context,
                        firstDate: DateTime(2000),
                        lastDate: DateTime.now(),
                      );
                      if (mounted) setState(() => filters.date = picked);
                    },
                    child: Text(date == null ? '날짜 선택' : '${dateText(date)} ×'),
                  ),
                ],
              ),
          ]),
          Container(
            color: Colors.white,
            padding: const EdgeInsets.fromLTRB(18, 18, 18, 12),
            child: label(widget.map ? '지도 내 물품' : '검색 결과 ${results.length}건'),
          ),
        ],
      ),
    );
  }
}

class CampusMap extends StatelessWidget {
  const CampusMap({
    super.key,
    this.results = const [],
    this.open,
    this.storage,
    this.radius = 500,
  });
  final List<Item> results;
  final ValueChanged<Item>? open;
  final int? storage;
  final int radius;
  @override
  Widget build(BuildContext context) {
    Widget pin(String s, Color color, VoidCallback? tap) => Material(
      elevation: 3,
      shadowColor: Colors.black38,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        onTap: tap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 7),
          child: Text('● $s', style: style(12, color, FontWeight.bold)),
        ),
      ),
    );
    return Container(
      height: storage == null ? 280 : 210,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: line),
        color: const Color(0xffeef0f4),
      ),
      child: Stack(
        children: [
          const Positioned.fill(child: CustomPaint(painter: _CampusPlan())),
          const Positioned(
            left: 12,
            top: 32,
            child: Text('학술정보관', style: TextStyle(color: muted)),
          ),
          const Positioned(
            right: 22,
            top: 18,
            child: Text('기념관', style: TextStyle(color: muted)),
          ),
          const Positioned(
            left: 20,
            bottom: 45,
            child: Text('성결관', style: TextStyle(color: muted)),
          ),
          if (storage == null) ...[
            Center(
              child: Container(
                width: 112 + radius * .1,
                height: 112 + radius * .1,
                decoration: BoxDecoration(
                  color: teal.withValues(alpha: .11),
                  shape: BoxShape.circle,
                  border: Border.all(width: 1.4, color: teal),
                ),
              ),
            ),
            for (final (index, i) in results.take(3).indexed)
              Align(
                alignment: [
                  const Alignment(-.48, -.42),
                  const Alignment(-.66, .24),
                  const Alignment(.75, -.05),
                ][index],
                child: pin(
                  '${i.found ? "습득" : "분실"} · ${i.name.length > 7 ? categories[i.category] : i.name}',
                  i.found ? blue : red,
                  () => open?.call(i),
                ),
              ),
          ],
          Align(
            alignment: storage == null
                ? const Alignment(.64, .59)
                : Alignment.center,
            child: pin(
              storage == null ? '지정 보관 장소' : places[storage!],
              green,
              storage != null
                  ? null
                  : () => showDialog(
                      context: context,
                      builder: (c) => AlertDialog(
                        title: label('지정 보관 장소'),
                        content: Text(places.take(2).join('\n')),
                      ),
                    ),
            ),
          ),
          Positioned(
            left: 10,
            bottom: 8,
            child: Container(
              color: Colors.white,
              padding: const EdgeInsets.all(4),
              child: Text('성결대학교 · 예시 지도', style: style(11, muted)),
            ),
          ),
        ],
      ),
    );
  }
}

class _CampusPlan extends CustomPainter {
  const _CampusPlan();
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 350, size.height / 260);
    final paint = Paint()..color = const Color(0xffdce4eb);
    for (final rect in [
      const Rect.fromLTWH(5, 16, 112, 51),
      const Rect.fromLTWH(245, 4, 90, 67),
      const Rect.fromLTWH(160, 88, 61, 70),
      const Rect.fromLTWH(10, 165, 97, 67),
      const Rect.fromLTWH(250, 135, 117, 78),
    ]) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(rect, const Radius.circular(6)),
        paint,
      );
    }
    paint
      ..strokeWidth = 13
      ..color = Colors.white;
    canvas.drawLine(const Offset(130, -10), const Offset(132, 270), paint);
    canvas.drawLine(const Offset(-10, 91), const Offset(360, 236), paint);
    canvas.drawLine(const Offset(88, 278), const Offset(280, -10), paint);
    canvas.drawLine(const Offset(384, 60), const Offset(100, 87), paint);
  }

  @override
  bool shouldRepaint(_CampusPlan old) => false;
}

class Alerts extends StatefulWidget {
  const Alerts(this.board, {super.key});
  final Board board;
  @override
  State<Alerts> createState() => _AlertsState();
}

class _AlertsState extends State<Alerts> {
  late int radius = widget.board.radius;
  late String center = widget.board.center;
  late final selected = {...widget.board.alertCategories};
  @override
  Widget build(BuildContext context) => page(
    '근처 알림 설정',
    [
      label('관심 위치'),
      gap,
      DropdownButtonFormField(
        initialValue: center,
        items: [
          for (final s in ['학술정보관', '성결관', '학생회관', '기념관'])
            DropdownMenuItem(value: s, child: Text(s)),
        ],
        onChanged: (s) => center = s!,
      ),
      space,
      label('알림 반경'),
      Wrap(
        spacing: 6,
        children: [
          for (final r in [100, 300, 500, 1000])
            ChoiceChip(
              label: Text('${r}m'),
              selected: r == radius,
              onSelected: (_) => setState(() => radius = r),
            ),
        ],
      ),
      space,
      label('물품 카테고리'),
      gap,
      Wrap(
        spacing: 6,
        children: [
          for (final (n, t) in categories.indexed)
            FilterChip(
              label: Text(t),
              selected: selected.contains(n),
              onSelected: (v) => setState(() {
                if (v) {
                  selected.add(n);
                } else {
                  selected.remove(n);
                }
              }),
            ),
        ],
      ),
      space,
      hint('시연에서는 관심 건물 이름과 카테고리가 일치하면 앱 안에 표시해요. 실제 GPS와 푸시 알림은 사용하지 않아요.'),
      space,
      label('최근 알림'),
      gap,
      for (final text in widget.board.alerts) ListTile(title: Text(text)),
      if (widget.board.alerts.isEmpty) note('새 알림이 없어요.'),
    ],
    action: primary('알림 설정 저장', () {
      final b = widget.board;
      b.radius = radius;
      b.center = center;
      b.alertCategories
        ..clear()
        ..addAll(selected);
      b.update();
      Navigator.pop(context);
    }),
  );
}
