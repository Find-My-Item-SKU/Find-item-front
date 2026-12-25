part of 'main.dart';

class Detail extends StatelessWidget {
  const Detail(this.board, this.item, {super.key});
  final Board board;
  final Item item;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: board,
    builder: (c, _) {
      final i = item;
      return page(
        i.found ? '습득물 상세' : '분실물 상세',
        [
          summary(i, compact: true),
          space,
          if (i.photo != null && i.stage != Stage.pending) ...[
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: ItemPhoto(i.photo!, height: 195, fit: BoxFit.cover),
            ),
            space,
          ],
          label('물품 정보'),
          gap,
          Text('${categories[i.category]}  ·  ${dateText(i.date)}'),
          gap,
          Text(i.location),
          gap,
          Text(i.description.isEmpty ? '등록된 추가 설명이 없습니다.' : i.description),
          space,
          if (i.stage == Stage.pending)
            hint('실물을 ${places[i.storage]}에 전달한 후 입고 확인을 기다려 주세요.'),
          if (i.stage == Stage.stored) ...[
            if (i.mine)
              hint('직접 등록한 습득물에는 반환을 신청할 수 없어요.')
            else
              hint('승인 후에만 수령 장소를 확인할 수 있어요.'),
            if (i.reason.isNotEmpty) ...[
              gap,
              hint('거절 사유 · ${i.reason}', warn: true),
            ],
          ],
          if (i.stage == Stage.review) ...[
            label('관리자 심사 대기'),
            gap,
            hint('신청이 접수됐어요. 관리자가 비공개 사진과 설명을 확인한 후 결정해요.'),
          ],
          if (i.stage == Stage.more) hint('추가 증빙 요청 · ${i.reason}', warn: true),
          if (i.stage == Stage.approved) ...[
            label('수령 안내'),
            gap,
            CampusMap(storage: i.storage),
            gap,
            label(places[i.storage]),
            note('평일 ${hours[i.storage]} · 방문 시 승인 화면을 보여 주세요.'),
          ],
          if (i.stage == Stage.done) hint('물품 수령이 완료됐어요.'),
          if (!i.found) hint('이 물건을 주웠다면 등록 탭에서 습득물을 등록해 주세요.'),
        ],
        action: switch (i.stage) {
          Stage.stored when !i.mine => primary(
            i.claimed ? '다시 신청' : '반환 신청',
            () => push(
              c,
              board.blocked || board.waiting ? Limit(board) : Claim(board, i),
            ),
          ),
          Stage.more => primary('추가 증빙 제출', () => push(c, Claim(board, i))),
          Stage.review => primary(
            'AI 특징 비교 결과',
            () => push(c, comparison(c, i)),
          ),
          _ => null,
        },
      );
    },
  );
}

Widget comparison(BuildContext context, Item item) => page('AI 특징 비교 결과', [
  summary(item, compact: true),
  space,
  label('특징 비교 요약'),
  gap,
  tag('불확실 · 수동 심사', gold),
  gap,
  hint('외부 AI를 사용하지 않는 시연 모드입니다. 관리자가 직접 검토합니다.'),
  space,
  label('관리자 심사 대기'),
  gap,
  note('내 활동에서 신청 상태를 확인할 수 있어요.'),
], action: primary('확인', () => root(context)));

class Claim extends StatefulWidget {
  const Claim(this.board, this.item, {super.key});
  final Board board;
  final Item item;
  @override
  State<Claim> createState() => _ClaimState();
}

class _ClaimState extends State<Claim> {
  late final more = widget.item.stage == Stage.more;
  late String claim = more ? widget.item.claim : '',
      place = more ? widget.item.lossPlace : '';
  late DateTime date = widget.item.lostOn ?? widget.item.date;
  File? proof;
  void submit() {
    final i = widget.item, b = widget.board;
    if (b.waiting || b.blocked) {
      push(context, Limit(b));
      return;
    }
    if (claim.trim().isEmpty || place.trim().isEmpty) {
      message(context, '비공개 특징과 분실 장소를 입력해 주세요.');
      return;
    }
    if (more && proof == null && claim == i.claim) {
      message(context, '설명을 보완하거나 증빙 사진을 선택해 주세요.');
      return;
    }
    i
      ..claim = claim.trim()
      ..proof = proof ?? (more ? i.proof : null)
      ..lossPlace = place
      ..lostOn = date
      ..stage = Stage.review
      ..reason = '';
    b.update();
    push(context, comparison(context, i));
  }

  @override
  Widget build(BuildContext context) => page(more ? '추가 증빙 제출' : '반환 신청', [
    summary(widget.item, compact: true),
    space,
    const Divider(),
    gap,
    if (more) hint(widget.item.reason, warn: true),
    Row(
      children: [
        Expanded(child: label('소유자 특징 입력')),
        TextButton.icon(
          onPressed: () => push(context, Limit(widget.board, example: true)),
          icon: const Icon(Icons.schedule, size: 16),
          label: const Text('타임아웃 예시'),
        ),
      ],
    ),
    note('공개 사진에 없는 특징을 구체적으로 입력해 주세요.'),
    space,
    field(
      '비공개 특징 설명 *',
      '예: 케이스 안쪽 오른쪽 흠집, 뚜껑 내부 스티커',
      (s) => claim = s,
      lines: 4,
      initial: claim,
    ),
    dateField(context, '분실 날짜', date, (v) => setState(() => date = v)),
    field('분실 장소 *', '예: 학술정보관 2층', (s) => place = s, initial: place),
    Text('추가 증빙 사진 (선택)', style: style()),
    gap,
    PhotoField('구매 내역 또는 증빙 사진 첨부', proof, (f) => setState(() => proof = f)),
    space,
    hint(
      '반복 신청 제한 · 거절 3회 누적 시 10분 동안 대기하며, 추가 3회 거절 시 신청이 중단됩니다.',
      warn: true,
    ),
  ], action: primary(more ? '추가 증빙 제출' : '반환 신청 제출', submit));
}

class Limit extends StatefulWidget {
  const Limit(this.board, {this.example = false, super.key});
  final Board board;
  final bool example;
  @override
  State<Limit> createState() => _LimitState();
}

class _LimitState extends State<Limit> {
  Timer? timer;
  @override
  void initState() {
    super.initState();
    if (!widget.example && widget.board.waiting) {
      timer = Timer.periodic(const Duration(seconds: 1), (t) {
        if (!widget.board.waiting) t.cancel();
        setState(() {});
      });
    }
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final b = widget.board;
    final seconds = widget.example
        ? 600
        : ((b.until?.difference(DateTime.now()).inSeconds ?? 0) + 1).clamp(
            0,
            600,
          );
    return page(
      widget.example ? '타임아웃 예시' : '반환 신청 제한',
      [
        space,
        const Icon(Icons.schedule, size: 48, color: gold),
        space,
        Center(
          child: label(
            b.blocked
                ? '반환 신청 중단'
                : seconds == 0
                ? '다시 신청할 수 있어요'
                : '남은 시간  ${two(seconds ~/ 60)}:${two(seconds % 60)}',
          ),
        ),
        space,
        hint(
          '거절 3회 누적 시 10분 대기 후 다시 신청할 수 있습니다. 추가 3회 거절 시 관리자에게 문의해 주세요.',
          warn: true,
        ),
      ],
      action: primary('관리자 문의', () => push(context, Inquiry(b))),
    );
  }
}

class Inquiry extends StatefulWidget {
  const Inquiry(this.board, {super.key});
  final Board board;
  @override
  State<Inquiry> createState() => _InquiryState();
}

class _InquiryState extends State<Inquiry> {
  String text = '';
  @override
  Widget build(BuildContext context) => page(
    '관리자 문의',
    [
      hint('시연용 문의는 기기에 임시로만 기록됩니다.'),
      space,
      field('문의 내용', '문의할 내용을 적어 주세요.', (v) => text = v, lines: 5),
      label('내 문의 내역'),
      for (final s in widget.board.inquiries)
        ListTile(title: Text(s), trailing: tag('접수')),
    ],
    action: primary('문의 등록', () {
      if (text.trim().isEmpty) {
        message(context, '문의 내용을 입력해 주세요.');
        return;
      }
      widget.board.inquiries.insert(0, text);
      Navigator.pop(context);
    }),
  );
}
