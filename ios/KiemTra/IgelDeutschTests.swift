import WebKit
import XCTest
@testable import IgelDeutsch

/// Chạy app thật trong máy giả lập iPhone và hỏi trang bằng JavaScript.
@MainActor
final class IgelDeutschTests: XCTestCase {
    private var window: UIWindow!
    private var screen: WebController!
    private var fileName = ""

    override func setUp() async throws {
        fileName = "thu-\(UUID().uuidString).json"
        try await open()
    }

    override func tearDown() async throws {
        window.isHidden = true
        window = nil
        screen = nil
    }

    private func open() async throws {
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        screen = WebController(progress: ProgressFile(name: fileName))
        window = UIWindow(windowScene: scene)
        window.rootViewController = screen
        window.makeKeyAndVisible()
        for _ in 0..<150 {
            if (try? await screen.web.evaluateJavaScript("!!document.querySelector('.prog')")) as? Bool == true { return }
            try await Task.sleep(nanoseconds: 200_000_000)
        }
        XCTFail("Trang chủ không mở được sau 30 giây")
    }

    private func js(_ body: String) async throws -> Any? {
        try await screen.web.callAsyncJavaScript(body, arguments: [:], in: nil, contentWorld: .page)
    }

    func testCoDuBaiHocVaDeThi() async throws {
        let counts = try await js("return ['A2','B1','B2'].map(l=>unitsOf(l).length+'/'+examsOf(l).length).join(' ')") as? String
        XCTAssertEqual(counts, "13/2 12/2 12/2")
    }

    func testMoiManHinhMoDuoc() async throws {
        let bad = try await js("""
        const errs=[];addEventListener('error',e=>errs.push(e.message));
        const R=['hoc','tap','viet','cd','lt','tv','gt','nghe','doc','np','so','lich','on','sua','thi','td','choi','choi-ghep','choi-dat','choi-cau','choi-nghe','choi-cao','bando','bando-0-ghep','bando-101-ghep','bando-201-ghep',...C.exams.map(x=>'thi-'+x.id)];
        for(const u of C.units)for(const k of['','-x0','-x1','-w','-g0','-g1','-l','-r','-s','-wr','-t'])R.push('bai-'+u.id+k);
        const main=document.getElementById('main');
        for(const r of R){location.hash=r;render();if(main.scrollWidth>main.clientWidth+1)errs.push(r+' tràn ngang');if(main.innerText.length<20)errs.push(r+' trống');for(const s of main.querySelectorAll('svg.igo,svg.fox'))if(s.getBoundingClientRect().width>152)errs.push(r+' hình vẽ quá to '+Math.round(s.getBoundingClientRect().width))}
        location.hash='hoc';await new Promise(r=>setTimeout(r,300));
        return R.length<400?'chỉ có '+R.length+' màn hình':errs.slice(0,8).join('; ')
        """) as? String
        XCTAssertEqual(bad, "")
    }

    /// Lưu ảnh các trang do chính WebKit vẽ, để xem lại bằng mắt.
    func testChupCacTrangChinh() async throws {
        let folder = URL(fileURLWithPath: "/tmp/igel-trang", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        for page in ["hoc", "lt", "bai-3", "tap", "choi", "bando", "thi", "thi-1", "td", "cd", "choi-cau", "choi-ghep"] {
            _ = try await js("location.hash='\(page)';await new Promise(r=>setTimeout(r,500));return 1")
            let image = try await screen.web.takeSnapshot(configuration: nil)
            try XCTUnwrap(image.pngData()).write(to: folder.appendingPathComponent(page + ".png"))
        }
    }

    func testMoiGoiAmThanhDocDuoc() async throws {
        let bad = try await js("""
        const I=await snd.index(),bad=[];
        for(const p in I._f){const r=await fetch('audio/'+I._f[p]);const n=(await r.arrayBuffer()).byteLength;
          const need=Math.max(...Object.values(I[p]).map(([s,l])=>s+l));if(!r.ok||n<need)bad.push(p)}
        return Object.keys(I._f).length+' gói, hỏng: '+bad.join()
        """) as? String
        XCTAssertEqual(bad, "43 gói, hỏng: ")
    }

    func testPhatDuocMotCau() async throws {
        let time = try await js("""
        const I=await snd.index(),p='u201',k=Object.keys(I[p])[0];let t=0;const el=snd.el;
        el.addEventListener('timeupdate',()=>{t=Math.max(t,el.currentTime)});
        const [s,n]=I[p][k],b=await snd.pack(p);
        const ok=await Promise.race([snd.one(new Blob([b.slice(s,s+n)],{type:'audio/mpeg'}),1,snd.tok),new Promise(r=>setTimeout(()=>r('quá giờ'),20000))]);
        return ok===true&&t>0.2?'ok':'kết quả '+ok+', chạy '+t+' giây'
        """) as? String
        XCTAssertEqual(time, "ok")
    }

    func testTienDoConKhiLocalStorageBiDon() async throws {
        _ = try await js("setScore('201.g0',88);localStorage.removeItem('igel.v1');return 1")
        try await Task.sleep(nanoseconds: 500_000_000)
        XCTAssertNotNil(ProgressFile(name: fileName).read())
        window.isHidden = true
        try await open()
        let score = try await js("return score('201.g0')") as? Int
        XCTAssertEqual(score, 88)
    }

    func testCauNoiVoiGiongNoi() async throws {
        let text = try await js("""
        if(mic.off)return'micro tắt';
        let got='',ended=false;const r=mic.rec=new SpeechRecognition();
        r.onresult=e=>got=e.results[0][0].transcript;r.onend=()=>{ended=true;mic.rec=null};
        // Không bấm micro thật trong máy giả lập: chỉ thử đường đi của kết quả.
        const post=webkit.messageHandlers.giongNoi;r.start();__giongNoi({text:'Guten Tag'});r.stop();
        for(let i=0;i<50&&!ended;i++){if(i===10)__giongNoi({end:true});await new Promise(r=>setTimeout(r,100))}
        return got+' '+ended
        """) as? String
        XCTAssertEqual(text, "Guten Tag true")
    }

    func testThuAmDungDuoc() async throws {
        let ok = try await js("return rec.ok") as? Bool
        XCTAssertEqual(ok, true)
    }

    func testKhongDocDuocTepNgoaiThuMucBai() async throws {
        let codes = try await js("""
        const c=[];for(const u of['khong-co.txt','%2e%2e/Info.plist','..%2FInfo.plist'])c.push((await fetch(u)).status);return c.join()
        """) as? String
        XCTAssertEqual(codes, "404,404,404")
    }
}
