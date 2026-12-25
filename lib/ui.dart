import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'model.dart';

const teal = Color(0xff176e74),
    ink = Color(0xff19242b),
    muted = Color(0xff62747f),
    line = Color(0xffdae4e8),
    wash = Color(0xfff4f6f7),
    mint = Color(0xffeef6f5),
    green = Color(0xff287749),
    gold = Color(0xff925300),
    red = Color(0xffb74145),
    blue = Color(0xff315f9a);
const gap = SizedBox(height: 12), space = SizedBox(height: 22);
TextStyle style([
  double size = 14,
  Color color = ink,
  FontWeight weight = FontWeight.w600,
]) => TextStyle(fontSize: size, color: color, fontWeight: weight, height: 1.4);
Text label(String s) => Text(s, style: style(16, ink, FontWeight.w800));
Text note(String s) => Text(s, style: style(13, muted, FontWeight.w400));
Widget tag(String text, [Color color = teal]) => Container(
  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
  decoration: BoxDecoration(
    color: color == gold
        ? const Color(0xfffff0d9)
        : color.withValues(alpha: .09),
    borderRadius: BorderRadius.circular(5),
  ),
  child: Text(text, style: style(12, color, FontWeight.w700)),
);
Widget badge(Item i) => tag(i.stage.label, switch (i.stage) {
  Stage.stored || Stage.approved => green,
  Stage.review || Stage.pending || Stage.more => gold,
  _ => muted,
});
Widget panel(
  List<Widget> children, {
  Color color = Colors.white,
  VoidCallback? tap,
  Color border = line,
  double pad = 15,
}) => Material(
  color: color,
  shape: RoundedRectangleBorder(
    side: BorderSide(color: border),
    borderRadius: BorderRadius.circular(12),
  ),
  clipBehavior: Clip.antiAlias,
  child: InkWell(
    onTap: tap,
    child: Padding(
      padding: EdgeInsets.all(pad),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: children,
      ),
    ),
  ),
);
Widget link(
  IconData icon,
  String title,
  String subtitle,
  VoidCallback tap, {
  Color color = Colors.white,
}) => panel(
  [
    Row(
      children: [
        Container(
          padding: const EdgeInsets.all(9),
          decoration: BoxDecoration(
            color: mint,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(icon, color: teal),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: style(15)),
              if (subtitle.isNotEmpty) note(subtitle),
            ],
          ),
        ),
        const Icon(Icons.chevron_right, size: 19),
      ],
    ),
  ],
  tap: tap,
  color: color,
);
Widget hint(String message, {bool warn = false}) => panel(
  [Text(message, style: style(13, warn ? gold : muted, FontWeight.w500))],
  color: warn ? const Color(0xfffff9ef) : mint,
  border: warn ? const Color(0xffeddbb9) : line,
  pad: 12,
);
Widget primary(String s, VoidCallback? onTap, {Color color = teal}) =>
    FilledButton(
      style: FilledButton.styleFrom(
        backgroundColor: color,
        padding: const EdgeInsets.symmetric(horizontal: 9),
      ),
      onPressed: onTap,
      child: Text(s, textAlign: TextAlign.center),
    );
Widget section(String title, List<Widget> children) => Container(
  color: Colors.white,
  padding: const EdgeInsets.all(18),
  margin: const EdgeInsets.only(bottom: 8),
  child: Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      if (title.isNotEmpty) ...[label(title), gap],
      ...children,
    ],
  ),
);
Widget page(
  String title,
  List<Widget> children, {
  Widget? action,
  bool grouped = false,
}) => Scaffold(
  appBar: AppBar(title: Text(title)),
  backgroundColor: grouped ? wash : Colors.white,
  body: ListView(
    padding: grouped ? EdgeInsets.zero : const EdgeInsets.all(18),
    children: [...children, space],
  ),
  bottomNavigationBar: action == null
      ? null
      : SafeArea(
          top: false,
          child: Container(
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: line)),
            ),
            padding: const EdgeInsets.fromLTRB(18, 12, 18, 10),
            child: action,
          ),
        ),
);
Future<T?> push<T>(BuildContext c, Widget screen) =>
    Navigator.push<T>(c, MaterialPageRoute(builder: (_) => screen));
void root(BuildContext c) => Navigator.popUntil(c, (r) => r.isFirst);
void message(BuildContext c, String s) => ScaffoldMessenger.of(c)
  ..hideCurrentSnackBar()
  ..showSnackBar(SnackBar(content: Text(s)));

class PrivacyNotice extends StatelessWidget {
  const PrivacyNotice({super.key});

  @override
  Widget build(BuildContext context) => panel([
    Row(
      children: [
        const Icon(Icons.lock_outline, size: 18, color: teal),
        const SizedBox(width: 6),
        Text('개인정보 보호 안내', style: style(14, teal)),
      ],
    ),
    const SizedBox(height: 6),
    note(
      '이메일과 닉네임은 회원 가입 및 계정 관리에 사용됩니다. 시연용 계정을 사용하고, 물품 설명과 사진에 연락처나 신분증 정보가 노출되지 않도록 해 주세요.',
    ),
  ], color: mint);
}

// Keep the original file for detail views, but bound each decoded bitmap.
class ItemPhoto extends StatelessWidget {
  const ItemPhoto(
    this.file, {
    super.key,
    required this.height,
    this.thumbnail = false,
    this.fit = BoxFit.contain,
  });
  final File file;
  final double height;
  final bool thumbnail;
  final BoxFit fit;

  @override
  Widget build(BuildContext context) {
    final ratio = MediaQuery.devicePixelRatioOf(context);
    final limit = thumbnail
        ? (height * ratio * 1.5).ceil()
        : (MediaQuery.sizeOf(context).width * ratio).ceil();
    return Image(
      image: ResizeImage(
        FileImage(file),
        width: limit,
        height: limit,
        policy: ResizeImagePolicy.fit,
      ),
      height: height,
      fit: fit,
      errorBuilder: (_, error, stack) => SizedBox(
        height: height,
        child: const Icon(Icons.broken_image_outlined, color: muted),
      ),
    );
  }
}

Widget summary(Item i, {bool compact = false}) {
  final icon = Container(
    width: 62,
    height: 68,
    decoration: BoxDecoration(
      color: const Color(0xffedf2f4),
      borderRadius: BorderRadius.circular(9),
    ),
    clipBehavior: Clip.antiAlias,
    child: i.photo != null && i.stage != Stage.pending
        ? ItemPhoto(i.photo!, height: 68, thumbnail: true, fit: BoxFit.cover)
        : Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(symbols[i.category], color: muted),
              Text(categories[i.category], style: style(10, muted)),
            ],
          ),
  );
  return Row(
    children: [
      icon,
      const SizedBox(width: 12),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (!compact)
              Wrap(
                spacing: 6,
                runSpacing: 4,
                children: [
                  tag(i.found ? '습득물' : '분실물', i.found ? teal : blue),
                  badge(i),
                ],
              ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Text(i.name, style: style(15, ink, FontWeight.w700)),
            ),
            note(
              '${i.location}  ·  ${compact ? i.stage.label : "${two(i.date.month)}.${two(i.date.day)}"}',
            ),
          ],
        ),
      ),
      if (!compact) const Icon(Icons.chevron_right, size: 18),
    ],
  );
}

Widget field(
  String title,
  String placeholder,
  ValueChanged<String> changed, {
  int lines = 1,
  String initial = '',
}) => Column(
  crossAxisAlignment: CrossAxisAlignment.stretch,
  children: [
    Text(title, style: style()),
    const SizedBox(height: 8),
    TextFormField(
      key: ValueKey(title),
      initialValue: initial,
      maxLines: lines,
      onChanged: changed,
      decoration: InputDecoration(hintText: placeholder),
    ),
    space,
  ],
);
Widget dateField(
  BuildContext c,
  String title,
  DateTime date,
  ValueChanged<DateTime> changed,
) => Column(
  crossAxisAlignment: CrossAxisAlignment.stretch,
  children: [
    Text(title, style: style()),
    const SizedBox(height: 8),
    panel(
      [
        Row(
          children: [
            Expanded(child: Text(dateText(date))),
            const Icon(Icons.calendar_today_outlined, size: 17),
          ],
        ),
      ],
      tap: () async {
        final d = await showDatePicker(
          context: c,
          initialDate: date,
          firstDate: DateTime(2000),
          lastDate: DateTime.now(),
        );
        if (d != null && c.mounted) changed(d);
      },
    ),
    space,
  ],
);

class PhotoField extends StatelessWidget {
  const PhotoField(this.title, this.file, this.change, {super.key});
  final String title;
  final File? file;
  final ValueChanged<File?> change;
  @override
  Widget build(BuildContext context) => panel(
    [
      if (file != null) ...[
        ItemPhoto(file!, height: 145),
        TextButton(onPressed: () => change(null), child: const Text('사진 제거')),
      ] else ...[
        gap,
        const Icon(Icons.add_photo_alternate_outlined, size: 30, color: muted),
        gap,
        Text(title, textAlign: TextAlign.center, style: style(13, muted)),
        gap,
      ],
    ],
    color: mint,
    tap: () async {
      try {
        final source = await showModalBottomSheet<ImageSource>(
          context: context,
          builder: (c) => SafeArea(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ListTile(
                  leading: const Icon(Icons.photo_library_outlined),
                  title: const Text('사진 보관함'),
                  onTap: () => Navigator.pop(c, ImageSource.gallery),
                ),
                ListTile(
                  leading: const Icon(Icons.camera_alt_outlined),
                  title: const Text('카메라로 촬영'),
                  onTap: () => Navigator.pop(c, ImageSource.camera),
                ),
              ],
            ),
          ),
        );
        if (source == null || !context.mounted) return;
        final picked = await ImagePicker().pickImage(
          source: source,
          maxWidth: 1500,
          maxHeight: 1500,
          requestFullMetadata: false,
        );
        if (context.mounted && picked != null) change(File(picked.path));
      } catch (_) {
        if (context.mounted) {
          message(context, '사진을 불러오지 못했어요. 기기 지원 여부와 접근 권한을 확인해 주세요.');
        }
      }
    },
  );
}
