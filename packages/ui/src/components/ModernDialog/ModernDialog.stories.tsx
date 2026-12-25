import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import TrashIcon from "../../icons/TrashIcon";
import { ModernButton } from "../ModernButton";
import { ModernMenu } from "../ModernMenu";
import { ModernPopover } from "../ModernPopover";
import { ModernDialog } from ".";

const meta: Meta<typeof ModernDialog> = {
  title: "UI/ModernDialog",
  component: ModernDialog,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernDialog>;

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại xác nhận
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Xoá bài viết này?"
        icon={<TrashIcon size={20} />}
        showClose
        footer={
          <>
            <ModernButton buttonVariant="ghost" onClick={() => setOpen(false)}>
              Huỷ
            </ModernButton>
            <ModernButton onClick={() => setOpen(false)}>Xác nhận xoá</ModernButton>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Bài viết sẽ được chuyển vào thùng rác và bạn có thể khôi phục trong 30 ngày.
        </p>
      </ModernDialog>
    </>
  );
}

function SizesDemo() {
  const [size, setSize] = useState<"xs" | "sm" | "md" | "lg" | null>(null);
  const sizes: Array<"xs" | "sm" | "md" | "lg"> = ["xs", "sm", "md", "lg"];
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {sizes.map((s) => (
        <ModernButton key={s} buttonVariant="secondary" onClick={() => setSize(s)}>
          Cỡ {s}
        </ModernButton>
      ))}
      <ModernDialog
        open={size !== null}
        onClose={() => setSize(null)}
        title={`Hộp thoại cỡ ${size ?? "xs"}`}
        maxWidth={size ?? "xs"}
        showClose
        footer={<ModernButton onClick={() => setSize(null)}>Đóng</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Nội dung mẫu để quan sát độ rộng tối đa của hộp thoại theo từng mức maxWidth.
        </p>
      </ModernDialog>
    </div>
  );
}

function FixedSizeDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại kích thước cố định
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Kích thước cố định 640 × 420"
        width={640}
        height={420}
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Chiều rộng và chiều cao được giới hạn để luôn vừa màn hình nhỏ hơn.
        </p>
      </ModernDialog>
    </>
  );
}

function LongContentDemo() {
  const [open, setOpen] = useState(false);
  const paragraphs = Array.from(
    { length: 20 },
    (_, i) =>
      `Đoạn ${i + 1}: Nội dung tiếng Việt dài có dấu để kiểm tra phần thân hộp thoại cuộn mượt bằng chuột và bàn phím trong khi tiêu đề và chân hộp thoại đứng yên.`,
  );
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở nội dung dài
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Điều khoản sử dụng"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Tôi đã đọc</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {paragraphs.map((text, idx) => (
            <p key={idx} style={{ margin: 0 }}>
              {text}
            </p>
          ))}
        </div>
      </ModernDialog>
    </>
  );
}

function FullScreenBelowDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Toàn màn hình dưới sm
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hộp thoại thích ứng điện thoại"
        fullScreenBelow="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Xong</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Thu nhỏ cửa sổ xuống dưới 600px để thấy hộp thoại chiếm toàn màn hình.
        </p>
      </ModernDialog>
    </>
  );
}

function SavingBlocksCloseDemo() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại đang lưu
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title="Lưu thay đổi"
        showClose
        footer={
          <>
            <ModernButton
              buttonVariant="ghost"
              disabled={saving}
              onClick={() => {
                if (!saving) setOpen(false);
              }}
            >
              Huỷ
            </ModernButton>
            <ModernButton buttonVariant="secondary" onClick={() => setSaving((v) => !v)}>
              {saving ? "Cho phép đóng" : "Giả lập đang lưu"}
            </ModernButton>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          {saving
            ? "Đang lưu… bấm Escape, nền mờ hoặc nút đóng sẽ không đóng hộp thoại."
            : "Bật chế độ giả lập đang lưu để thử bỏ qua yêu cầu đóng."}
        </p>
      </ModernDialog>
    </>
  );
}

function NestedDemo() {
  const [outerOpen, setOuterOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOuterOpen(true)}>
        Mở hộp thoại lồng nhau
      </ModernButton>
      <ModernDialog
        open={outerOpen}
        onClose={() => setOuterOpen(false)}
        title="Hộp thoại ngoài"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOuterOpen(false)}>Đóng ngoài</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0 }}>Mở hộp thoại thứ hai và bấm Escape để đóng lớp trên cùng.</p>
          <ModernButton buttonVariant="secondary" onClick={() => setInnerOpen(true)}>
            Mở hộp thoại trong
          </ModernButton>
        </div>
        <ModernDialog
          open={innerOpen}
          onClose={() => setInnerOpen(false)}
          title="Hộp thoại trong"
          maxWidth="xs"
          showClose
          footer={<ModernButton onClick={() => setInnerOpen(false)}>Đóng trong</ModernButton>}
        >
          <p style={{ margin: 0 }}>Bấm Escape chỉ đóng hộp thoại này.</p>
        </ModernDialog>
      </ModernDialog>
    </>
  );
}

function ContentClassNameDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{`.lcd-story-no-pad { padding: 0; display: grid; grid-template-columns: 1fr 1fr; }`}</style>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại hai cột không đệm
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Bố cục hai cột"
        maxWidth="sm"
        showClose
        contentClassName="lcd-story-no-pad"
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <div style={{ padding: 20, borderRight: "1px solid var(--lh-border-subtle)" }}>
          <p style={{ margin: 0 }}>Cột trái: danh mục chọn nhanh.</p>
        </div>
        <div style={{ padding: 20 }}>
          <p style={{ margin: 0 }}>Cột phải: nội dung chi tiết hiển thị sát cạnh.</p>
        </div>
      </ModernDialog>
    </>
  );
}

function WithPopoverAndMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại có popover và menu
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hộp thoại có lớp phủ con"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <ModernPopover
            trigger={<ModernButton buttonVariant="secondary">Mở popover</ModernButton>}
          >
            <div style={{ padding: 12 }}>
              Bấm ra nền mờ một lần chỉ đóng popover; bấm lần nữa mới đóng hộp thoại.
            </div>
          </ModernPopover>
          <ModernMenu
            trigger={<ModernButton buttonVariant="secondary">Mở menu</ModernButton>}
            items={[
              { key: "edit", label: "Chỉnh sửa", onSelect: () => {} },
              { key: "copy", label: "Sao chép", onSelect: () => {} },
            ]}
          />
        </div>
      </ModernDialog>
    </>
  );
}

export const Confirm: Story = {
  tags: ["visual"],
  render: () => <ConfirmDemo />,
};

export const Sizes: Story = {
  render: () => <SizesDemo />,
};

export const FixedSize: Story = {
  render: () => <FixedSizeDemo />,
};

export const LongContent: Story = {
  render: () => <LongContentDemo />,
};

export const FullScreenBelow: Story = {
  render: () => <FullScreenBelowDemo />,
};

export const SavingBlocksClose: Story = {
  render: () => <SavingBlocksCloseDemo />,
};

export const Nested: Story = {
  render: () => <NestedDemo />,
};

export const ContentClassName: Story = {
  render: () => <ContentClassNameDemo />,
};

export const WithPopoverAndMenu: Story = {
  render: () => <WithPopoverAndMenuDemo />,
};

function FullScreenWithoutHeaderDemo() {
  const [open, setOpen] = useState(false);
  const [closeCount, setCloseCount] = useState(0);

  return (
    <div>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại toàn màn hình
      </ModernButton>
      <output aria-label="Số lần đóng">{closeCount}</output>
      <ModernDialog
        open={open}
        onClose={() => {
          setCloseCount((count) => count + 1);
          setOpen(false);
        }}
        title="Xem hồ sơ"
        fullScreen
        hideHeader
      >
        <ModernButton buttonVariant="secondary" onClick={() => setOpen(false)}>
          Đóng
        </ModernButton>
        <p>
          Hồ sơ này tổng hợp toàn bộ thông tin đã được ghi nhận trong quá trình làm việc, bao gồm
          các mốc thời gian quan trọng, những thay đổi về nội dung và các ghi chú do người phụ trách
          để lại cho những người tiếp nhận sau.
        </p>
        <p>
          Người dùng có thể cuộn xuống để xem lần lượt từng phần của hồ sơ. Nội dung được sắp xếp
          theo thứ tự thời gian, bắt đầu từ khi hồ sơ được khởi tạo cho đến những cập nhật gần nhất,
          nhằm giúp việc tra cứu trở nên rõ ràng và thuận tiện hơn.
        </p>
        <p>
          Mỗi mục trong hồ sơ đều đi kèm với thời điểm ghi nhận và người thực hiện thao tác. Điều
          này giúp bảo đảm tính minh bạch và cho phép đối chiếu lại khi cần thiết, đặc biệt trong
          những trường hợp phải rà soát lại toàn bộ quá trình xử lý.
        </p>
        <p>
          Các thông tin được lưu trữ ở đây chỉ mang tính tham khảo trong nội bộ và không thay thế
          cho bất kỳ văn bản chính thức nào. Khi có sự khác biệt giữa nội dung hiển thị và tài liệu
          gốc, tài liệu gốc luôn được ưu tiên áp dụng.
        </p>
        <p>
          Trong quá trình sử dụng, nếu phát hiện thông tin chưa chính xác hoặc còn thiếu sót, người
          dùng nên ghi chú lại và thông báo cho bộ phận phụ trách để kịp thời điều chỉnh. Việc này
          góp phần duy trì chất lượng dữ liệu và giảm thiểu các hiểu nhầm không đáng có.
        </p>
        <p>
          Phần nội dung tiếp theo mô tả chi tiết hơn về quy trình xử lý, các bước kiểm tra và những
          tiêu chí đánh giá đã được thống nhất từ trước. Những tiêu chí này được áp dụng thống nhất
          cho tất cả các hồ sơ cùng loại.
        </p>
        <p>
          Quy trình bắt đầu bằng việc tiếp nhận yêu cầu, sau đó là bước xác minh thông tin và phân
          loại hồ sơ theo mức độ ưu tiên. Mỗi bước đều có người chịu trách nhiệm cụ thể và được ghi
          nhận lại trong hệ thống để phục vụ việc tra soát về sau.
        </p>
        <p>
          Sau khi hoàn tất các bước kiểm tra, hồ sơ sẽ được chuyển sang bộ phận phê duyệt. Thời gian
          phê duyệt phụ thuộc vào tính chất và khối lượng công việc, nhưng thông thường sẽ được xử
          lý trong vòng vài ngày làm việc.
        </p>
        <p>
          Trường hợp hồ sơ chưa đạt yêu cầu, người phụ trách sẽ gửi lại kèm theo nhận xét cụ thể để
          người nộp bổ sung hoặc điều chỉnh. Những nhận xét này được lưu lại cùng hồ sơ nhằm bảo đảm
          tính liên tục trong quá trình xử lý.
        </p>
        <p>
          Khi hồ sơ đã được phê duyệt, kết quả sẽ được cập nhật vào phần cuối của trang này. Người
          dùng có thể theo dõi trạng thái hiện tại và thời điểm cập nhật gần nhất để nắm được tiến
          độ xử lý một cách nhanh chóng.
        </p>
        <p>
          Các ghi chú bổ sung được thêm vào bởi người phụ trách sẽ xuất hiện ngay dưới phần trạng
          thái. Những ghi chú này có thể bao gồm lưu ý về thời hạn, yêu cầu bổ sung tài liệu hoặc
          các thông tin cần lưu tâm trong quá trình sử dụng.
        </p>
        <p>
          Việc lưu trữ hồ sơ được thực hiện theo chính sách bảo mật hiện hành. Chỉ những người có
          quyền truy cập phù hợp mới có thể xem đầy đủ nội dung, và mọi thao tác truy cập đều được
          ghi nhận lại để phục vụ công tác kiểm tra khi cần.
        </p>
        <p>
          Người dùng được khuyến nghị không chia sẻ nội dung hồ sơ ra bên ngoài hệ thống. Trong
          trường hợp cần trích xuất thông tin, cần thực hiện theo đúng quy định và có sự chấp thuận
          của người có thẩm quyền.
        </p>
        <p>
          Đối với các hồ sơ đã đóng, nội dung vẫn được giữ lại trong một khoảng thời gian nhất định
          trước khi được lưu trữ dài hạn. Trong thời gian này, người dùng vẫn có thể tra cứu nhưng
          không thể chỉnh sửa thêm.
        </p>
        <p>
          Mọi thay đổi sau khi hồ sơ đã đóng sẽ được ghi nhận thành một phiên bản mới, kèm theo lý
          do thay đổi và người thực hiện. Cách làm này giúp duy trì lịch sử đầy đủ và tránh mất mát
          thông tin quan trọng.
        </p>
        <p>
          Phần mô tả dưới đây được giữ lại nhằm mục đích minh họa cho giao diện. Trong ứng dụng thực
          tế, nội dung sẽ được lấy từ dữ liệu của hồ sơ tương ứng và hiển thị theo đúng cấu trúc đã
          được định nghĩa trước.
        </p>
        <p>
          Các đoạn văn dài giúp kiểm tra khả năng cuộn của nội dung trong chế độ toàn màn hình. Khi
          nội dung vượt quá chiều cao khả dụng, thanh cuộn sẽ xuất hiện và người dùng có thể cuộn
          xuống để xem toàn bộ thông tin.
        </p>
        <p>
          Trong chế độ toàn màn hình, phần nội dung chiếm toàn bộ không gian còn lại của màn hình.
          Điều này đặc biệt hữu ích trên các thiết bị nhỏ, nơi diện tích hiển thị bị hạn chế và
          người dùng cần tập trung vào nội dung chính.
        </p>
        <p>
          Việc không hiển thị thanh tiêu đề giúp tiết kiệm thêm không gian theo chiều dọc. Tuy
          nhiên, người dùng vẫn cần một cách rõ ràng để đóng hộp thoại, vì vậy nút đóng phải luôn
          được đặt ở vị trí dễ thấy trong phần nội dung.
        </p>
        <p>
          Cuối cùng, hãy bảo đảm rằng mọi thông tin hiển thị đều đã được kiểm tra kỹ lưỡng trước khi
          chia sẻ cho người khác. Chất lượng của hồ sơ phụ thuộc vào sự cẩn thận của từng người
          trong suốt quá trình làm việc.
        </p>
      </ModernDialog>
    </div>
  );
}

export const FullScreenWithoutHeader: Story = {
  render: () => <FullScreenWithoutHeaderDemo />,
};
