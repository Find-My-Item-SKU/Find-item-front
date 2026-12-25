part of 'main.dart';

class Register extends StatefulWidget {
  const Register(this.board, this.found, {super.key});
  final Board board;
  final bool found;
  @override
  State<Register> createState() => _RegisterState();
}

class _RegisterState extends State<Register> {
  int step = 1, category = 0, storage = 0;
  String name = '', location = '', description = '';
  DateTime date = DateTime.now();
  File? photo, privatePhoto;
  void next() {
    if (name.trim().isEmpty || location.trim().isEmpty) {
      message(context, '물품명과 장소를 입력해 주세요.');
      return;
    }
    if (widget.found && step < 3) {
      setState(() => step++);
      return;
    }
    final item =
        Item(
            name.trim(),
            location.trim(),
            category,
            widget.found ? Stage.pending : Stage.lost,
            mine: true,
            storage: storage,
          )
          ..photo = photo
          ..privatePhoto = privatePhoto
          ..description = description
          ..date = date;
    widget.board.add(item);
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (c) => page('등록 완료', [
          space,
          const Icon(Icons.check_circle_outline, color: teal, size: 56),
          gap,
          Center(child: label(widget.found ? '보관 확인 대기 중이에요' : '분실물을 등록했어요')),
          space,
          panel([summary(item, compact: true)]),
          space,
          if (widget.found) ...[
            hint('${places[storage]}에 실물을 전달해 주세요. 관리자가 입고를 확인하면 목록에 공개됩니다.'),
            gap,
            CampusMap(storage: storage),
          ],
        ], action: primary('확인', () => root(c))),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final found = widget.found;
    return PopScope(
      canPop: step == 1,
      onPopInvokedWithResult: (popped, _) {
        if (!popped && step > 1) setState(() => step--);
      },
      child: page(
        found ? '습득물 등록 ($step/3)' : '분실물 등록',
        [
          if (found) ...[
            Row(
              children: [
                for (int n = 1; n <= 3; n++)
                  Expanded(
                    child: Container(
                      height: 4,
                      margin: const EdgeInsets.symmetric(horizontal: 2),
                      color: n <= step ? teal : line,
                    ),
                  ),
              ],
            ),
            space,
          ],
          if (step == 1) ...[
            label('물품 정보 입력'),
            space,
            field('물품명 *', '예: 검은색 무선 이어폰 케이스', (s) => name = s, initial: name),
            DropdownButtonFormField(
              initialValue: category,
              decoration: const InputDecoration(labelText: '카테고리'),
              items: [
                for (final (n, t) in categories.indexed)
                  DropdownMenuItem(value: n, child: Text(t)),
              ],
              onChanged: (v) => category = v!,
            ),
            space,
            dateField(
              context,
              found ? '습득 날짜' : '분실 날짜',
              date,
              (v) => setState(() => date = v),
            ),
            field(
              found ? '습득 장소 *' : '분실 장소 *',
              '예: 학술정보관 2층',
              (s) => location = s,
              initial: location,
            ),
            field(
              '공개 설명',
              '색상, 종류 등 공개 가능한 정보만 적어 주세요.',
              (s) => description = s,
              lines: 3,
              initial: description,
            ),
          ],
          if (step == 2 || !found) ...[
            label('물품 사진 등록'),
            gap,
            PhotoField('외관 사진 선택', photo, (f) => setState(() => photo = f)),
            space,
            if (found) ...[
              label('비공개 특징 사진'),
              gap,
              note('관리자가 실제 물품과 대조할 수 있는 흠집이나 각인 사진을 선택해 주세요.'),
              gap,
              PhotoField(
                '검증용 사진 선택',
                privatePhoto,
                (f) => setState(() => privatePhoto = f),
              ),
              space,
            ],
            hint('사진은 선택 사항입니다. 시연용 사진만 사용해 주세요. 사진이 없으면 예시 아이콘으로 표시됩니다.'),
          ],
          if (step == 3) ...[
            label('지정 보관 장소 선택'),
            gap,
            note('교내 보관 장소를 한 곳 선택해 주세요.'),
            gap,
            for (final (n, t) in places.indexed) ...[
              panel(
                [
                  Row(
                    children: [
                      Icon(
                        n == storage
                            ? Icons.radio_button_checked
                            : Icons.radio_button_off,
                        color: n == storage ? teal : muted,
                      ),
                      gap,
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(t, style: style()),
                            note('평일 ${hours[n]}'),
                          ],
                        ),
                      ),
                      if (n == storage)
                        tag('선택')
                      else if (n == 2)
                        tag('협의 중', muted),
                    ],
                  ),
                ],
                color: n == storage ? mint : Colors.white,
                tap: n == 2 ? null : () => setState(() => storage = n),
              ),
              gap,
            ],
            CampusMap(storage: storage),
            gap,
            hint(
              '등록 후 지정 장소에 물품을 직접 맡겨 주세요. 관리자가 입고를 확인해야 보관이 시작됩니다.',
              warn: true,
            ),
          ],
        ],
        action: primary(
          found && step < 3
              ? '다음'
              : found
              ? '습득물 등록 완료'
              : '분실물 등록 완료',
          next,
        ),
      ),
    );
  }
}
